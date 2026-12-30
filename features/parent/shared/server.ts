import "server-only";
import { db, dbDialect } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";
import type { Transaction } from "kysely";
import type { Database } from "@/db/database";
import { z } from "zod";

export type Tx = Transaction<Database>;
export class ManagementError extends Error {}

export const id = z.coerce.number().int().positive().max(2147483647);
export const email = z.string().trim().toLowerCase().email().max(254);
export const name = z.string().trim().min(1).max(191);
export const currency = z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a three-letter currency code");
export const timestamp = (date = new Date()) => dbDialect === "sqlite" ? date.toISOString() : date;

export function customers() {
    return db.selectFrom("tenants")
        .where("deleted_at", "is", null)
        .where("slug", "!=", PARENT_TENANT_SLUG);
}

export async function customerOptions() {
    const rows = await customers().select(["id", "name", "email"])
        .where("status", "=", "active").orderBy("name").execute();
    return rows.map(row => ({ value: String(row.id), label: row.name + " · " + row.email }));
}

// Serialize concurrent changes to a customer's billing records, including first inserts.
export async function lockCustomer(trx: Tx, tenantId: number) {
    const result = await trx.updateTable("tenants").set({ updated_at: timestamp() })
        .where("id", "=", tenantId).where("slug", "!=", PARENT_TENANT_SLUG)
        .where("deleted_at", "is", null).where("status", "=", "active").executeTakeFirst();
    if (!Number(result.numUpdatedRows)) throw new ManagementError("Choose an active customer.");
}
