import type { Kysely } from "kysely";
import { schemaTypes, identityColumn, boolDefault, jsonDefault, enumCheck, type DatabaseDialect } from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);
    return {
        async up(db: Kysely<unknown>) {
            await db.schema.createTable("tenant_settings")
                .addColumn("tenant_id", d.integer, col => col.notNull().primaryKey().references("tenants.id"))
                .addColumn("time_zone", d.str(100), col => col.notNull().defaultTo("UTC"))
                .addColumn("currency", d.str(3), col => col.notNull().defaultTo("USD"))
                .addColumn("locale", d.str(32), col => col.notNull().defaultTo("en"))
                .addColumn("fiscal_year_start_month", d.integer, col => col.notNull().defaultTo(1))
                .addColumn("theme", d.str(12), col => col.notNull().defaultTo("system"))
                .addColumn("localization", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("notifications", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("custom_settings", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addCheckConstraint("tenant_settings_theme_check",
                    enumCheck(dialect, "theme", ["light", "dark", "system"]))
                .execute();

            await db.schema.createTable("tenant_branding")
                .addColumn("tenant_id", d.integer, col => col.notNull().primaryKey().references("tenants.id"))
                .addColumn("display_name", d.str(191))
                .addColumn("tagline", d.str(512))
                .addColumn("logo_url", d.str(512))
                .addColumn("dark_logo_url", d.str(512))
                .addColumn("favicon_url", d.str(512))
                .addColumn("support_email", d.str(254))
                .addColumn("support_url", d.str(512))
                .addColumn("privacy_policy_url", d.str(512))
                .addColumn("terms_of_service_url", d.str(512))
                .addColumn("configuration", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .execute();

            await db.schema.createTable("tenant_security_policies")
                .addColumn("tenant_id", d.integer, col => col.notNull().primaryKey().references("tenants.id"))
                .addColumn("password_policy", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("session_policy", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("login_policy", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("network_policy", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("api_policy", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("retention_policy", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("version", d.integer, col => col.notNull().defaultTo(1))
                .addColumn("updated_by", d.integer, col => col.references("users.id"))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .execute();

            await db.schema.createTable("tenant_feature_flags")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("feature_key", d.str(191), col => col.notNull())
                .addColumn("is_enabled", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .addColumn("configuration", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("enabled_at", d.timestamp)
                .addColumn("expires_at", d.timestamp)
                .addColumn("updated_by", d.integer, col => col.references("users.id"))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addUniqueConstraint("tenant_feature_flags_tenant_feature_uq", ["tenant_id","feature_key"])
                .execute();

        },
        async down(db: Kysely<unknown>) {
            await db.schema.dropTable("tenant_feature_flags").execute();
            await db.schema.dropTable("tenant_security_policies").execute();
            await db.schema.dropTable("tenant_branding").execute();
            await db.schema.dropTable("tenant_settings").execute();
        },
    };
}
