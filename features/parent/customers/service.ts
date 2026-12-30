import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";
import { countryCodes } from "@/features/auth/schema";
import { customers, email, id, name, timestamp, ManagementError } from "../shared/server";

const customer = z.object({
    id: id.optional(), name, email,
    country: z.string().toUpperCase().refine(value => countryCodes.includes(value), "Choose a valid country."),
    status: z.enum(["active", "suspended"]),
});

export function listCustomers() {
    return customers().select(["id", "name", "country_code", "email", "status"]).orderBy("name").execute();
}

export async function saveCustomer(data: Record<string, unknown>) {
    const input = customer.parse(data);
    const values = { name: input.name, email: input.email, country_code: input.country,
        status: input.status, suspended_at: input.status === "suspended" ? timestamp() : null };
    if (!input.id) {
        await db.insertInto("tenants").values({ ...values, slug: randomUUID() }).execute();
        return;
    }
    const result = await db.updateTable("tenants").set({ ...values, updated_at: timestamp() })
        .where("id", "=", input.id).where("slug", "!=", PARENT_TENANT_SLUG)
        .where("status", "in", ["active", "suspended"]).where("deleted_at", "is", null).executeTakeFirst();
    if (!Number(result.numUpdatedRows)) throw new ManagementError("This customer is unavailable.");
}
