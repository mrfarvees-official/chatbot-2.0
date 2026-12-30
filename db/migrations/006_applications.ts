import type { Kysely } from "kysely";
import { schemaTypes, identityColumn, boolDefault, jsonDefault, enumCheck, type DatabaseDialect } from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);
    return {
        async up(db: Kysely<unknown>) {
            await db.schema.createTable("tenant_applications")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("public_id", d.uuid, col => col.notNull().defaultTo(d.uuidDefault).unique())
                .addColumn("name", d.str(191), col => col.notNull())
                .addColumn("slug", d.str(191), col => col.notNull())
                .addColumn("description", d.text)
                .addColumn("application_type", d.str(32), col => col.notNull())
                .addColumn("environment", d.str(32), col => col.notNull())
                .addColumn("website_url", d.str(512))
                .addColumn("configuration", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("status", d.str(32), col => col.notNull().defaultTo("pending"))
                .addColumn("last_connected_at", d.timestamp)
                .addColumn("created_by", d.integer, col => col.references("users.id"))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("deleted_at", d.timestamp)
                .addUniqueConstraint("tenant_applications_tenant_slug_uq", ["tenant_id","slug"])
                .addUniqueConstraint("tenant_applications_tenant_id_uq", ["tenant_id","id"])
                .addCheckConstraint("tenant_applications_application_type_check",
                    enumCheck(dialect, "application_type", ["website", "web_application", "mobile_application", "desktop_application", "backend_service"]))
                .addCheckConstraint("tenant_applications_environment_check",
                    enumCheck(dialect, "environment", ["development", "staging", "production"]))
                .addCheckConstraint("tenant_applications_status_check",
                    enumCheck(dialect, "status", ["pending", "active", "disabled", "suspended"]))
                .execute();

            await db.schema.createTable("application_allowed_origins")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("application_id", d.integer, col => col.notNull().references("tenant_applications.id"))
                .addColumn("origin", d.str(512), col => col.notNull())
                .addColumn("is_active", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, true)))
                .addColumn("verified_at", d.timestamp)
                .addColumn("created_by", d.integer, col => col.references("users.id"))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addUniqueConstraint("application_allowed_origins_application_origin_uq", ["application_id","origin"])
                .execute();

            await db.schema.createTable("tenant_api_clients")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("application_id", d.integer)
                .addForeignKeyConstraint("tenant_api_clients_application_id_fk", ["tenant_id", "application_id"], "tenant_applications", ["tenant_id", "id"])
                .addColumn("client_id", d.uuid, col => col.notNull().defaultTo(d.uuidDefault).unique())
                .addColumn("name", d.str(191), col => col.notNull())
                .addColumn("description", d.text)
                .addColumn("authentication_type", d.str(32), col => col.notNull())
                .addColumn("scopes", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, [])))
                .addColumn("allowed_ip_addresses", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, [])))
                .addColumn("rate_limits", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("status", d.str(32), col => col.notNull().defaultTo("active"))
                .addColumn("expires_at", d.timestamp)
                .addColumn("last_used_at", d.timestamp)
                .addColumn("revoked_at", d.timestamp)
                .addColumn("revoked_by", d.integer, col => col.references("users.id"))
                .addColumn("created_by", d.integer, col => col.references("users.id"))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("deleted_at", d.timestamp)
                .addUniqueConstraint("tenant_api_clients_tenant_id_uq", ["tenant_id","id"])
                .addCheckConstraint("tenant_api_clients_authentication_type_check",
                    enumCheck(dialect, "authentication_type", ["hmac", "api_key", "oauth2"]))
                .addCheckConstraint("tenant_api_clients_status_check",
                    enumCheck(dialect, "status", ["active", "disabled", "revoked", "expired"]))
                .execute();

            await db.schema.createTable("tenant_api_secrets")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("api_client_id", d.integer, col => col.notNull().references("tenant_api_clients.id"))
                .addColumn("key_id", d.uuid, col => col.notNull().defaultTo(d.uuidDefault).unique())
                .addColumn("secret_prefix", d.str(64), col => col.notNull())
                .addColumn("encrypted_secret", d.text)
                .addColumn("secret_hash", d.text)
                .addColumn("encryption_key_version", d.integer)
                .addColumn("algorithm", d.str(32))
                .addColumn("version", d.integer, col => col.notNull().defaultTo(1))
                .addColumn("status", d.str(32), col => col.notNull().defaultTo("active"))
                .addColumn("expires_at", d.timestamp)
                .addColumn("last_used_at", d.timestamp)
                .addColumn("revoked_at", d.timestamp)
                .addColumn("revoked_by", d.integer, col => col.references("users.id"))
                .addColumn("created_by", d.integer, col => col.references("users.id"))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addUniqueConstraint("tenant_api_secrets_api_version_uq", ["api_client_id","version"])
                .addCheckConstraint("tenant_api_secrets_status_check",
                    enumCheck(dialect, "status", ["active", "retiring", "revoked"]))
                .execute();

        },
        async down(db: Kysely<unknown>) {
            await db.schema.dropTable("tenant_api_secrets").execute();
            await db.schema.dropTable("tenant_api_clients").execute();
            await db.schema.dropTable("application_allowed_origins").execute();
            await db.schema.dropTable("tenant_applications").execute();
        },
    };
}
