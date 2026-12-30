import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { sql } from "kysely";
import { db } from "@/lib/db";
import { email, id, ManagementError, timestamp, type Tx } from "../shared/server";

const digest = (token: string) => createHash("sha256").update(token).digest("hex");
const week = 7 * 24 * 60 * 60 * 1000;

export async function signupInvite(data: Record<string, unknown>, actor: number) {
    const address = email.parse(data.email);
    const token = randomBytes(32).toString("hex");
    await db.transaction().execute(async trx => {
        const account = await trx.selectFrom("users").select("id").where("email", "=", address).executeTakeFirst();
        if (account) throw new ManagementError("This email already has an account. Use a new signup email.");
        await trx.updateTable("customer_invitations").set({ revoked_at: timestamp() })
            .where("email", "=", address).where("accepted_at", "is", null).where("revoked_at", "is", null).execute();
        await trx.insertInto("customer_invitations").values({
            email: address, token_hash: digest(token), invited_by: actor,
            expires_at: timestamp(new Date(Date.now() + week)),
        }).execute();
    });
    return token;
}

export async function signupInvites() {
    const rows = await db.selectFrom("customer_invitations as i").leftJoin("tenants as t", "t.id", "i.tenant_id")
        .select(["i.id", "i.email", "i.accepted_at", "i.revoked_at", "i.expires_at", "t.name"])
        .orderBy("i.id", "desc").execute();
    return rows.map(row => {
        const expires = new Date(row.expires_at);
        const status = row.accepted_at ? "accepted" : row.revoked_at ? "revoked" :
            expires.getTime() <= Date.now() ? "expired" : "pending";
        return {
            key: "signup-" + row.id, status,
            cells: [row.email, row.name ?? "Awaiting signup", "Tenant Owner", expires.toISOString().slice(0, 10), status],
            actions: status === "pending" ? [{ operation: "revokeSignup" as const, label: "Revoke invite",
                values: { id: String(row.id) }, note: "Revoke signup for " + row.email + "?" }] : [],
        };
    });
}

export async function revokeSignup(data: Record<string, unknown>) {
    const result = await db.updateTable("customer_invitations").set({ revoked_at: timestamp() })
        .where("id", "=", id.parse(data.id)).where("accepted_at", "is", null)
        .where("revoked_at", "is", null).executeTakeFirst();
    if (!Number(result.numUpdatedRows)) throw new ManagementError("Invitation unavailable.");
}

export async function signupAddress(token: string) {
    if (!/^[a-f0-9]{64}$/.test(token)) return null;
    const now = timestamp();
    const row = await db.selectFrom("customer_invitations").select("email")
        .where("token_hash", "=", digest(token)).where("accepted_at", "is", null).where("revoked_at", "is", null)
        .where("expires_at", ">", sql<Date>`${now}`).executeTakeFirst();
    return row?.email ?? null;
}

export async function claimSignup(trx: Tx, token: string, address: string, tenant: number) {
    const now = timestamp();
    const result = await trx.updateTable("customer_invitations").set({ tenant_id: tenant, accepted_at: now })
        .where("token_hash", "=", digest(token)).where("email", "=", address)
        .where("accepted_at", "is", null).where("revoked_at", "is", null)
        .where("expires_at", ">", sql<Date>`${now}`).executeTakeFirst();
    if (!Number(result.numUpdatedRows)) throw new ManagementError("Use a valid signup link and the invited account email.");
}

export async function startPlan(trx: Tx, tenant: number, choice: "free" | "trial") {
    const plan = await trx.selectFrom("plans").select("id").where("slug", "=", "signup-" + choice)
        .where("status", "=", "active").where("deleted_at", "is", null).executeTakeFirstOrThrow();
    const now = new Date();
    const end = choice === "trial" ? timestamp(new Date(now.getTime() + week)) : null;
    await trx.insertInto("tenant_subscriptions").values({
        tenant_id: tenant, plan_id: plan.id, amount: 0, currency: "USD", billing_cycle: "monthly",
        starts_at: timestamp(now), status: end ? "trialing" : "active",
        trial_starts_at: end ? timestamp(now) : null, trial_ends_at: end, ends_at: end,
    }).execute();
}
