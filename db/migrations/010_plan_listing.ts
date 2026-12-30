import type { Kysely } from "kysely";
import type { Database } from "../database";
import { boolDefault, schemaTypes, type DatabaseDialect } from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);
    return {
        async up(db: Kysely<Database>) {
            await db.schema.alterTable("plans")
                .addColumn("is_listed", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .execute();
            await db.updateTable("plans").set({ is_listed: dialect === "sqlite" ? 1 : true })
                .where("slug", "in", ["free", "basic", "plus", "pro"])
                .where("status", "=", "active").where("deleted_at", "is", null).execute();
        },
        async down(db: Kysely<Database>) {
            await db.schema.alterTable("plans").dropColumn("is_listed").execute();
        },
    };
}
