import { db, dbDialect } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";
import { sql } from "kysely";
import { z } from "zod";
import { id, lockCustomer, ManagementError, timestamp } from "../shared/server";

export async function settleTrials(user?: number) {
    const now = timestamp();
    const trial = db.selectFrom("plans").select("id").where("slug", "=", "signup-trial");
    const free = db.selectFrom("plans").select("id").where("slug", "=", "signup-free");
    let query = db.updateTable("tenant_subscriptions")
        .set({ plan_id: free, status: "active", starts_at: sql<Date>`trial_ends_at`, ends_at: null, updated_at: now })
        .where("plan_id", "in", trial).where("status", "=", "trialing")
        .where("trial_ends_at", "<=", sql<Date>`${now}`);
    if (user !== undefined) query = query.where("tenant_id", "in", db.selectFrom("tenant_memberships")
        .select("tenant_id").where("user_id", "=", user).where("status", "=", "active").where("deleted_at", "is", null));
    await query.execute();
}

export async function listSubscriptions() {
    await settleTrials();
    return db.selectFrom("tenant_subscriptions as s")
        .innerJoin("tenants as t", "t.id", "s.tenant_id").innerJoin("plans as p", "p.id", "s.plan_id")
        .select(["s.id", "t.name as customer", "p.name as plan", "s.currency", "s.amount",
            "s.billing_cycle", "s.status", "s.starts_at"])
        .where("t.slug", "!=", PARENT_TENANT_SLUG).where("t.deleted_at", "is", null)
        .orderBy("s.id", "desc").execute();
}

function availablePrices(executor: Pick<typeof db, "selectFrom">) {
    return executor.selectFrom("plan_prices as price").innerJoin("plans as p", "p.id", "price.plan_id")
        .where("price.is_active", "=", sql<boolean>`${dbDialect === "sqlite" ? 1 : true}`)
        .where("p.status", "=", "active").where("p.deleted_at", "is", null);
}

export function listedPrices() {
    return availablePrices(db)
        .where("p.is_listed", "=", dbDialect === "sqlite" ? 1 : true)
        .where("p.slug", "not in", ["signup-free", "signup-trial"])
        .select(["p.id", "p.name", "p.description", "price.currency", "price.amount", "price.billing_cycle"])
        .orderBy("p.sort_order").orderBy("price.amount").orderBy("p.name").execute();
}

export function listPrices(publicOnly = false) {
    let prices = availablePrices(db);
    if (publicOnly) prices = prices.where("p.is_public", "=", dbDialect === "sqlite" ? 1 : true)
        .where("price.amount", ">", "0");
    return prices.select(["price.id", "price.currency", "price.amount",
        "price.billing_cycle", "p.name"]).orderBy("p.name").execute();
}

export async function subscribe(data: Record<string, unknown>, owner?: number) {
    const input = z.object({ tenant: id, price: id }).parse(data);
    await db.transaction().execute(async trx => {
        await lockCustomer(trx, input.tenant);
        if (owner !== undefined) {
            const membership = await trx.selectFrom("tenant_memberships").select("id")
                .where("tenant_id", "=", input.tenant).where("user_id", "=", owner)
                .where("is_owner", "=", dbDialect === "sqlite" ? 1 : true)
                .where("status", "=", "active").where("deleted_at", "is", null).executeTakeFirst();
            if (!membership) throw new ManagementError("Only the workspace owner can upgrade.");
        }
        const starter = trx.selectFrom("plans").select("id").where("slug", "in", ["signup-free", "signup-trial"]);
        await trx.updateTable("tenant_subscriptions").set({ status: "cancelled", ends_at: timestamp(), cancelled_at: timestamp() })
            .where("tenant_id", "=", input.tenant).where("plan_id", "in", starter)
            .where("status", "in", ["active", "trialing", "paused"]).execute();
        const existing = await trx.selectFrom("tenant_subscriptions").select("id")
            .where("tenant_id", "=", input.tenant)
            .where("status", "not in", ["cancelled", "expired"]).executeTakeFirst();
        if (existing) throw new ManagementError("Cancel the existing subscription before starting another.");
        let prices = availablePrices(trx);
        if (owner !== undefined) prices = prices
            .where("p.is_public", "=", dbDialect === "sqlite" ? 1 : true)
            .where("price.amount", ">", "0");
        const price = await prices
            .select(["price.plan_id", "price.id", "price.currency", "price.amount", "price.billing_cycle"])
            .where("price.id", "=", input.price).executeTakeFirst();
        if (!price) throw new ManagementError("Choose an active plan price.");
        await trx.insertInto("tenant_subscriptions").values({
            tenant_id: input.tenant, plan_id: price.plan_id, plan_price_id: price.id,
            amount: price.amount, currency: price.currency, billing_cycle: price.billing_cycle,
            starts_at: timestamp(), status: "active", billing_provider: "manual",
        }).execute();
    });
}

export async function changeSubscription(data: Record<string, unknown>) {
    const input = z.object({ id, status: z.enum(["active", "paused", "cancelled"]) }).parse(data);
    const now = timestamp();
    const result = await db.updateTable("tenant_subscriptions").set({
        status: input.status, updated_at: now,
        ...(input.status === "paused" && { paused_at: now }),
        ...(input.status === "active" && { resumed_at: now }),
        ...(input.status === "cancelled" && { cancelled_at: now, ends_at: now }),
    }).where("id", "=", input.id)
        .where("tenant_id", "in", db.selectFrom("tenants").select("id")
            .where("slug", "!=", PARENT_TENANT_SLUG).where("deleted_at", "is", null))
        .where("status", "in", input.status === "cancelled" ? ["active", "paused", "trialing", "past_due", "pending"]
            : [input.status === "paused" ? "active" : "paused"]).executeTakeFirst();
    if (!Number(result.numUpdatedRows)) throw new ManagementError("Subscription status changed. Refresh and retry.");
}
