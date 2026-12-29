import type { Kysely } from "kysely";

import {
    type DatabaseDialect,
    schemaTypes,
    identityColumn,
    boolDefault,
    booleanChecks,
    enumCheck,
    checkExpression,
} from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);

    return {
        async up(db: Kysely<any>): Promise<void> {

            // ==========================================
            // TENANTS TABLE
            // ==========================================

            await db.schema
                .createTable("tenants")

                // Identity
                .addColumn("id", d.id, column =>
                    identityColumn(column, dialect)
                )

                .addColumn("slug", d.str(191), column =>
                    column.notNull().unique()
                )

                .addColumn("name", d.str(191), column =>
                    column.notNull()
                )

                .addColumn("legal_name", d.str(191))

                .addColumn("registration_number", d.str(191))

                // Contact information
                .addColumn("email", d.str(254), column =>
                    column.notNull()
                )

                .addColumn("telephone_primary", d.str(32))
                .addColumn("telephone_secondary", d.str(32))
                .addColumn("website", d.str(512))

                // Address
                .addColumn("address_line1", d.str(255))
                .addColumn("address_line2", d.str(255))
                .addColumn("address_line3", d.str(255))

                .addColumn("city", d.str(191))
                .addColumn("state", d.str(191))
                .addColumn("postal_code", d.str(32))

                .addColumn("country_code", d.str(2), column =>
                    column.notNull()
                )

                // Lifecycle
                .addColumn("status", d.str(32), column =>
                    column
                        .notNull()
                        .defaultTo("pending")
                )

                .addColumn("suspended_at", d.timestamp)
                .addColumn("suspension_reason", d.text)

                .addColumn("terminated_at", d.timestamp)
                .addColumn("purge_after", d.timestamp)

                // Timestamps
                .addColumn("created_at", d.timestamp, column =>
                    column
                        .notNull()
                        .defaultTo(d.now)
                )

                .addColumn("updated_at", d.timestamp, column =>
                    column
                        .notNull()
                        .defaultTo(d.now)
                )

                .addColumn("deleted_at", d.timestamp)

                // Constraints
                .addCheckConstraint(
                    "tenants_status_check",
                    enumCheck(dialect, "status", [
                        "pending",
                        "provisioning",
                        "active",
                        "suspended",
                        "inactive",
                        "terminated",
                    ])
                )

                .execute();

            // Tenant indexes

            await db.schema
                .createIndex("tenants_status_deleted_at_idx")
                .on("tenants")
                .columns(["status", "deleted_at"])
                .execute();


            // ==========================================
            // USERS TABLE
            // ==========================================

            await db.schema
                .createTable("users")

                // Identity
                .addColumn("id", d.id, column =>
                    identityColumn(column, dialect)
                )

                .addColumn("email", d.str(254), column =>
                    column.notNull().unique()
                )

                .addColumn("username", d.str(191))

                .addColumn("first_name", d.str(191), column =>
                    column.notNull()
                )

                .addColumn("last_name", d.str(191))

                // Credentials
                .addColumn("password_hash", d.str(255))

                // Profile
                .addColumn("telephone", d.str(32))
                .addColumn("avatar_url", d.str(512))

                // Verification
                .addColumn("email_verified_at", d.timestamp)
                .addColumn("telephone_verified_at", d.timestamp)

                // Localization
                .addColumn("locale", d.str(32))
                .addColumn("time_zone", d.str(64))

                // Security
                .addColumn("mfa_enabled", d.bool, column =>
                    column
                        .notNull()
                        .defaultTo(boolDefault(dialect, false))
                )

                .addColumn("failed_login_attempts", d.integer, column =>
                    column
                        .notNull()
                        .defaultTo(0)
                )

                .addColumn("locked_until", d.timestamp)

                .addColumn("last_login_at", d.timestamp)
                .addColumn("last_active_at", d.timestamp)
                .addColumn("password_changed_at", d.timestamp)

                // Lifecycle
                .addColumn("status", d.str(32), column =>
                    column
                        .notNull()
                        .defaultTo("pending")
                )

                // Timestamps
                .addColumn("created_at", d.timestamp, column =>
                    column
                        .notNull()
                        .defaultTo(d.now)
                )

                .addColumn("updated_at", d.timestamp, column =>
                    column
                        .notNull()
                        .defaultTo(d.now)
                )

                .addColumn("deleted_at", d.timestamp)

                // Constraints
                .addCheckConstraint(
                    "users_status_check",
                    enumCheck(dialect, "status", [
                        "pending",
                        "active",
                        "suspended",
                        "inactive",
                        "locked",
                    ])
                )

                .addCheckConstraint(
                    "users_mfa_enabled_check",
                    booleanChecks(dialect, "mfa_enabled")
                )

                .addCheckConstraint(
                    "users_failed_login_attempts_check",
                    checkExpression(
                        dialect,
                        "failed_login_attempts >= 0",
                        ["failed_login_attempts"]
                    )
                )

                .execute();
        },

        async down(db: Kysely<any>): Promise<void> {
            await db.schema
                .dropTable("users")
                .execute();

            await db.schema
                .dropTable("tenants")
                .execute();
        },
    };
}