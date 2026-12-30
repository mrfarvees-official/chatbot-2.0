import { sql, type Kysely } from "kysely";

import {
    type DatabaseDialect,
    schemaTypes,
    identityColumn,
    boolDefault,
    booleanChecks,
    enumCheck,
    scopeCheck,
} from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);

    return {
        async up(db: Kysely<any>): Promise<void> {

            // ==========================================
            // ROLES
            // ==========================================

            await db.schema
                .createTable("roles")

                .addColumn("id", d.id, column =>
                    identityColumn(column, dialect)
                )

                .addColumn("tenant_id", d.integer)

                .addColumn("name", d.str(191), column =>
                    column.notNull()
                )

                .addColumn("slug", d.str(191), column =>
                    column.notNull()
                )

                .addColumn("description", d.text)

                .addColumn("scope", d.str(32), column =>
                    column.notNull()
                )

                .addColumn("scope_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("is_system", d.bool, column =>
                    column
                        .notNull()
                        .defaultTo(boolDefault(dialect, false))
                )

                .addColumn("is_protected", d.bool, column =>
                    column
                        .notNull()
                        .defaultTo(boolDefault(dialect, false))
                )

                .addColumn("is_default", d.bool, column =>
                    column
                        .notNull()
                        .defaultTo(boolDefault(dialect, false))
                )

                .addColumn("is_active", d.bool, column =>
                    column
                        .notNull()
                        .defaultTo(boolDefault(dialect, true))
                )

                .addColumn("created_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                .addColumn("updated_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                .addColumn("deleted_at", d.timestamp)

                // Foreign keys
                .addForeignKeyConstraint(
                    "roles_tenant_fk",
                    ["tenant_id"],
                    "tenants",
                    ["id"]
                )

                // Constraints
                .addUniqueConstraint(
                    "roles_scope_slug_unique",
                    ["scope", "scope_id", "slug"]
                )

                .addUniqueConstraint(
                    "roles_tenant_id_unique",
                    ["tenant_id", "id"]
                )

                .addCheckConstraint(
                    "roles_scope_check",
                    enumCheck(dialect, "scope", [
                        "platform",
                        "tenant",
                    ])
                )

                .addCheckConstraint(
                    "roles_scope_consistency_check",
                    sql.raw(scopeCheck("role"))
                )

                .addCheckConstraint(
                    "roles_is_system_check",
                    booleanChecks(dialect, "is_system")
                )

                .addCheckConstraint(
                    "roles_is_protected_check",
                    booleanChecks(dialect, "is_protected")
                )

                .addCheckConstraint(
                    "roles_is_default_check",
                    booleanChecks(dialect, "is_default")
                )

                .addCheckConstraint(
                    "roles_is_active_check",
                    booleanChecks(dialect, "is_active")
                )

                .execute();

            await db.schema
                .createIndex("roles_tenant_status_idx")
                .on("roles")
                .columns(["tenant_id", "is_active"])
                .execute();


            // ==========================================
            // TENANT MEMBERSHIPS
            // ==========================================

            await db.schema
                .createTable("tenant_memberships")

                .addColumn("id", d.id, column =>
                    identityColumn(column, dialect)
                )

                .addColumn("tenant_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("user_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("is_owner", d.bool, column =>
                    column
                        .notNull()
                        .defaultTo(boolDefault(dialect, false))
                )

                .addColumn("status", d.str(32), column =>
                    column
                        .notNull()
                        .defaultTo("invited")
                )

                .addColumn("invited_by", d.integer)

                .addColumn("invited_at", d.timestamp)
                .addColumn("joined_at", d.timestamp)
                .addColumn("last_active_at", d.timestamp)

                .addColumn("suspended_at", d.timestamp)
                .addColumn("suspension_reason", d.text)

                .addColumn("created_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                .addColumn("updated_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                .addColumn("deleted_at", d.timestamp)

                // Foreign keys
                .addForeignKeyConstraint(
                    "memberships_tenant_fk",
                    ["tenant_id"],
                    "tenants",
                    ["id"]
                )

                .addForeignKeyConstraint(
                    "memberships_user_fk",
                    ["user_id"],
                    "users",
                    ["id"]
                )

                .addForeignKeyConstraint(
                    "memberships_invited_by_fk",
                    ["invited_by"],
                    "users",
                    ["id"]
                )

                // Constraints
                .addUniqueConstraint(
                    "memberships_tenant_user_unique",
                    ["tenant_id", "user_id"]
                )

                .addUniqueConstraint(
                    "memberships_tenant_id_unique",
                    ["tenant_id", "id"]
                )

                .addCheckConstraint(
                    "memberships_status_check",
                    enumCheck(dialect, "status", [
                        "invited",
                        "active",
                        "suspended",
                        "revoked",
                    ])
                )

                .addCheckConstraint(
                    "memberships_is_owner_check",
                    booleanChecks(dialect, "is_owner")
                )

                .execute();

            await db.schema
                .createIndex("memberships_user_status_idx")
                .on("tenant_memberships")
                .columns(["user_id", "status"])
                .execute();


            // ==========================================
            // TENANT MEMBERSHIP ROLES
            // ==========================================

            await db.schema
                .createTable("tenant_membership_roles")

                .addColumn("id", d.id, column =>
                    identityColumn(column, dialect)
                )

                .addColumn("tenant_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("membership_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("role_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("assigned_by", d.integer)

                .addColumn("assigned_at", d.timestamp)
                .addColumn("expires_at", d.timestamp)

                .addColumn("is_active", d.bool, column =>
                    column
                        .notNull()
                        .defaultTo(boolDefault(dialect, true))
                )

                .addColumn("revoked_at", d.timestamp)
                .addColumn("revoked_by", d.integer)

                .addColumn("created_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                .addColumn("updated_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                // Composite foreign keys enforce tenant isolation.
                .addForeignKeyConstraint(
                    "membership_roles_membership_fk",
                    ["tenant_id", "membership_id"],
                    "tenant_memberships",
                    ["tenant_id", "id"]
                )

                .addForeignKeyConstraint(
                    "membership_roles_role_fk",
                    ["tenant_id", "role_id"],
                    "roles",
                    ["tenant_id", "id"]
                )

                .addForeignKeyConstraint(
                    "membership_roles_assigned_by_fk",
                    ["assigned_by"],
                    "users",
                    ["id"]
                )

                .addForeignKeyConstraint(
                    "membership_roles_revoked_by_fk",
                    ["revoked_by"],
                    "users",
                    ["id"]
                )

                // Constraints
                .addUniqueConstraint(
                    "membership_roles_unique",
                    ["membership_id", "role_id"]
                )

                .addCheckConstraint(
                    "membership_roles_is_active_check",
                    booleanChecks(dialect, "is_active")
                )

                .execute();

            await db.schema
                .createIndex("membership_roles_tenant_role_idx")
                .on("tenant_membership_roles")
                .columns(["tenant_id", "role_id"])
                .execute();


            // ==========================================
            // TENANT INVITATIONS
            // ==========================================

            await db.schema
                .createTable("tenant_invitations")

                .addColumn("id", d.id, column =>
                    identityColumn(column, dialect)
                )

                .addColumn("tenant_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("role_id", d.integer, column =>
                    column.notNull()
                )

                .addColumn("invited_by", d.integer, column =>
                    column.notNull()
                )

                .addColumn("email", d.str(254), column =>
                    column.notNull()
                )

                .addColumn("token_hash", d.str(255), column =>
                    column.notNull().unique()
                )

                .addColumn("status", d.str(32), column =>
                    column
                        .notNull()
                        .defaultTo("pending")
                )

                .addColumn("expires_at", d.timestamp, column =>
                    column.notNull()
                )

                .addColumn("accepted_at", d.timestamp)
                .addColumn("accepted_by", d.integer)

                .addColumn("revoked_at", d.timestamp)
                .addColumn("revoked_by", d.integer)

                .addColumn("created_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                .addColumn("updated_at", d.timestamp, column =>
                    column.notNull().defaultTo(d.now)
                )

                // Foreign keys
                .addForeignKeyConstraint(
                    "invitations_tenant_fk",
                    ["tenant_id"],
                    "tenants",
                    ["id"]
                )

                .addForeignKeyConstraint(
                    "invitations_role_fk",
                    ["tenant_id", "role_id"],
                    "roles",
                    ["tenant_id", "id"]
                )

                .addForeignKeyConstraint(
                    "invitations_invited_by_fk",
                    ["invited_by"],
                    "users",
                    ["id"]
                )

                .addForeignKeyConstraint(
                    "invitations_accepted_by_fk",
                    ["accepted_by"],
                    "users",
                    ["id"]
                )

                .addForeignKeyConstraint(
                    "invitations_revoked_by_fk",
                    ["revoked_by"],
                    "users",
                    ["id"]
                )

                // Constraints
                .addCheckConstraint(
                    "invitations_status_check",
                    enumCheck(dialect, "status", [
                        "pending",
                        "accepted",
                        "expired",
                        "revoked",
                    ])
                )

                .execute();

            await db.schema
                .createIndex("invitations_tenant_email_idx")
                .on("tenant_invitations")
                .columns(["tenant_id", "email", "status"])
                .execute();

            await db.schema
                .createIndex("invitations_expiration_idx")
                .on("tenant_invitations")
                .columns(["status", "expires_at"])
                .execute();
        },

        async down(db: Kysely<any>): Promise<void> {
            await db.schema
                .dropTable("tenant_invitations")
                .execute();

            await db.schema
                .dropTable("tenant_membership_roles")
                .execute();

            await db.schema
                .dropTable("tenant_memberships")
                .execute();

            await db.schema
                .dropTable("roles")
                .execute();
        },
    };
}