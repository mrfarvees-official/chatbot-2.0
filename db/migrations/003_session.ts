import type { Kysely } from "kysely";

import {
    type DatabaseDialect,
    schemaTypes,
} from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);

    return {
        async up(db: Kysely<unknown>): Promise<void> {
            await db.schema
                .createTable("user_sessions")

                .addColumn("id", d.uuid, column =>
                    column.primaryKey()
                )

                .addColumn("user_id", d.id, column =>
                    column
                        .notNull()
                        .references("users.id")
                        .onDelete("cascade")
                )

                .addColumn("expires_at", d.timestamp, column =>
                    column.notNull()
                )

                .addColumn("revoked_at", d.timestamp)

                .addColumn("created_at", d.timestamp, column =>
                    column
                        .notNull()
                        .defaultTo(d.now)
                )

                .execute();

            await db.schema
                .createIndex("user_sessions_user_id_idx")
                .on("user_sessions")
                .column("user_id")
                .execute();

            await db.schema
                .createIndex("user_sessions_expires_at_idx")
                .on("user_sessions")
                .column("expires_at")
                .execute();
        },

        async down(db: Kysely<unknown>): Promise<void> {
            await db.schema
                .dropTable("user_sessions")
                .execute();
        },
    };
}