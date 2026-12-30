import { db } from "@/lib/db";
import { z } from "zod";
import { name, currency, id, timestamp, ManagementError } from "../shared/server";

const plan = z.object({
    id: id.optional(),
    name,
    slug: z.string().trim().toLowerCase().max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by hyphens."),
    description: z.string().trim().max(1000),
    status: z.enum(["draft", "active", "archived"]),
    amount: z.string().regex(/^\d{1,15}(?:\.\d{1,4})?$/, "Enter a nonnegative amount with up to four decimal places."),
    currency,
    cycle: z.enum(["monthly", "quarterly", "semi_annually", "annually"]),
});

export function listPlans() {
    return db.selectFrom("plans as p")
        .leftJoin("plan_prices as price", "price.plan_id", "p.id")
        .select(["p.id", "p.name", "p.slug", "p.description", "p.status", "price.id as priceId",
            "price.amount", "price.currency", "price.billing_cycle"])
        .where("p.deleted_at", "is", null).orderBy("p.name").orderBy("price.id").execute();
}

export async function savePlan(data: Record<string, unknown>) {
    const input = plan.parse(data);
    await db.transaction().execute(async trx => {
        const values = { name: input.name, slug: input.slug, description: input.description || null, status: input.status };
        if (input.id) {
            const result = await trx.updateTable("plans").set({ ...values, updated_at: timestamp() })
                .where("id", "=", input.id).where("deleted_at", "is", null).executeTakeFirst();
            if (!Number(result.numUpdatedRows)) throw new ManagementError("Plan unavailable.");
        } else {
            await trx.insertInto("plans").values(values).execute();
        }
        const saved = await trx.selectFrom("plans").select("id").where("slug", "=", input.slug).executeTakeFirstOrThrow();
        const price = await trx.selectFrom("plan_prices").select("id").where("plan_id", "=", saved.id)
            .where("currency", "=", input.currency).where("billing_cycle", "=", input.cycle).executeTakeFirst();
        if (price) {
            await trx.updateTable("plan_prices").set({ amount: input.amount, updated_at: timestamp() })
                .where("id", "=", price.id).execute();
        } else {
            await trx.insertInto("plan_prices").values({
                plan_id: saved.id, currency: input.currency, billing_cycle: input.cycle, amount: input.amount,
            }).execute();
        }
    });
}
