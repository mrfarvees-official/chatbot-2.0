import type { Kysely } from "kysely";
import type { Database } from "../database";
import type { DatabaseDialect } from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    return {
        async up(db: Kysely<Database>) {
            if (dialect !== "postgres") return;
            await db.schema.alterTable("roles")
                .dropConstraint("roles_tenant_fk")
                .execute();
        },
        async down(db: Kysely<Database>) {
            if (dialect !== "postgres") return;
            await db.schema.alterTable("roles")
                .addForeignKeyConstraint("roles_tenant_fk", ["tenant_id"], "tenants", ["id"])
                .execute();
        },
    };
}
