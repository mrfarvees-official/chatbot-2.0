import type { Kysely } from "kysely";
import type { Database } from "../database";
import { schemaTypes, identityColumn, type DatabaseDialect } from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);
    return {
        async up(db: Kysely<Database>) {
            await db.schema.createTable("customer_invitations")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("email", d.str(254), col => col.notNull())
                .addColumn("token_hash", d.str(64), col => col.notNull().unique())
                .addColumn("invited_by", d.integer, col => col.notNull().references("users.id"))
                .addColumn("expires_at", d.timestamp, col => col.notNull())
                .addColumn("accepted_at", d.timestamp)
                .addColumn("revoked_at", d.timestamp)
                .addColumn("tenant_id", d.integer, col => col.references("tenants.id"))
                .execute();
            await db.insertInto("plans").values([
                { name: "Free", slug: "signup-free", status: "active", trial_days: 0 },
                { name: "7-day trial", slug: "signup-trial", status: "active", trial_days: 7 },
            ]).execute();
        },
        async down(db: Kysely<Database>) {
            await db.deleteFrom("plans").where("slug", "in", ["signup-free", "signup-trial"]).execute();
            await db.schema.dropTable("customer_invitations").execute();
        },
    };
}
