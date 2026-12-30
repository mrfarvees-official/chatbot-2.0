import { z } from "zod";
import { db } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";
import { id, name, email, currency, timestamp, lockCustomer } from "../shared/server";

const profile = z.object({
    tenant: id, name, email, currency,
    telephone: z.string().trim().max(32).regex(/^[+0-9 ()-]*$/, "Enter a telephone number."),
    vat: z.string().trim().max(191),
});

export function listProfiles() {
    return db.selectFrom("tenant_billing_profiles as b").innerJoin("tenants as t", "t.id", "b.tenant_id")
        .select(["t.name as customer", "b.tenant_id", "b.billing_name", "b.billing_email",
            "b.billing_telephone", "b.currency", "b.vat_number"])
        .where("t.slug", "!=", PARENT_TENANT_SLUG).where("t.deleted_at", "is", null)
        .orderBy("t.name").execute();
}

export async function saveProfile(data: Record<string, unknown>) {
    const input = profile.parse(data);
    await db.transaction().execute(async trx => {
        await lockCustomer(trx, input.tenant);
        const values = {
            billing_name: input.name, billing_email: input.email, currency: input.currency,
            vat_number: input.vat || null, billing_telephone: input.telephone || null,
        };
        const existing = await trx.selectFrom("tenant_billing_profiles").select("id")
            .where("tenant_id", "=", input.tenant).executeTakeFirst();
        if (existing) {
            await trx.updateTable("tenant_billing_profiles").set({ ...values, updated_at: timestamp() })
                .where("id", "=", existing.id).execute();
        } else {
            await trx.insertInto("tenant_billing_profiles").values({ ...values, tenant_id: input.tenant }).execute();
        }
    });
}
