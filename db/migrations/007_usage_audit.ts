import type { Kysely } from "kysely";
import { schemaTypes, identityColumn, boolDefault, jsonDefault, enumCheck, type DatabaseDialect } from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);
    return {
        async up(db: Kysely<unknown>) {
            await db.schema.createTable("tenant_usage_limits")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("metric", d.str(64), col => col.notNull())
                .addColumn("soft_limit", d.bigint)
                .addColumn("hard_limit", d.bigint)
                .addColumn("period", d.str(32), col => col.notNull())
                .addColumn("allow_overage", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .addColumn("is_active", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, true)))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addUniqueConstraint("tenant_usage_limits_tenant_metric_period_uq", ["tenant_id","metric","period"])
                .addCheckConstraint("tenant_usage_limits_period_check",
                    enumCheck(dialect, "period", ["hourly", "daily", "monthly", "annually", "billing_cycle", "lifetime"]))
                .execute();

            await db.schema.createTable("tenant_usage_records")
                .addColumn("id", d.uuid, col => col.primaryKey().defaultTo(d.uuidDefault))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("application_id", d.integer)
                .addForeignKeyConstraint("tenant_usage_records_application_id_fk", ["tenant_id", "application_id"], "tenant_applications", ["tenant_id", "id"])
                .addColumn("user_id", d.integer, col => col.references("users.id"))
                .addColumn("api_client_id", d.integer)
                .addForeignKeyConstraint("tenant_usage_records_api_client_id_fk", ["tenant_id", "api_client_id"], "tenant_api_clients", ["tenant_id", "id"])
                .addColumn("metric", d.str(64), col => col.notNull())
                .addColumn("quantity", d.bigint, col => col.notNull())
                .addColumn("idempotency_key", d.str(191), col => col.notNull())
                .addColumn("reference_type", d.str(64))
                .addColumn("reference_id", d.str(191))
                .addColumn("metadata", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("recorded_at", d.timestamp, col => col.notNull())
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addUniqueConstraint("tenant_usage_records_tenant_idempotency_uq", ["tenant_id","idempotency_key"])
                .execute();
            await db.schema.createIndex("tenant_usage_records_tenant_id_metric_recorded_at_idx")
                .on("tenant_usage_records").columns(["tenant_id","metric","recorded_at"]).execute();

            await db.schema.createTable("tenant_audit_logs")
                .addColumn("id", d.uuid, col => col.primaryKey().defaultTo(d.uuidDefault))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("application_id", d.integer)
                .addForeignKeyConstraint("tenant_audit_logs_application_id_fk", ["tenant_id", "application_id"], "tenant_applications", ["tenant_id", "id"])
                .addColumn("actor_type", d.str(32), col => col.notNull())
                .addColumn("actor_id", d.str(191))
                .addColumn("action", d.str(191), col => col.notNull())
                .addColumn("resource_type", d.str(191), col => col.notNull())
                .addColumn("resource_id", d.str(191))
                .addColumn("description", d.text)
                .addColumn("old_values", d.json)
                .addColumn("new_values", d.json)
                .addColumn("ip_address", d.str(64))
                .addColumn("user_agent", d.text)
                .addColumn("request_id", d.str(191))
                .addColumn("correlation_id", d.str(191))
                .addColumn("outcome", d.str(32), col => col.notNull())
                .addColumn("severity", d.str(32), col => col.notNull())
                .addColumn("metadata", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addCheckConstraint("tenant_audit_logs_actor_type_check",
                    enumCheck(dialect, "actor_type", ["user", "api_client", "service", "system"]))
                .addCheckConstraint("tenant_audit_logs_outcome_check",
                    enumCheck(dialect, "outcome", ["success", "failure", "denied"]))
                .addCheckConstraint("tenant_audit_logs_severity_check",
                    enumCheck(dialect, "severity", ["info", "warning", "error", "critical"]))
                .execute();
            await db.schema.createIndex("tenant_audit_logs_tenant_id_created_at_idx")
                .on("tenant_audit_logs").columns(["tenant_id","created_at"]).execute();

        },
        async down(db: Kysely<unknown>) {
            await db.schema.dropTable("tenant_audit_logs").execute();
            await db.schema.dropTable("tenant_usage_records").execute();
            await db.schema.dropTable("tenant_usage_limits").execute();
        },
    };
}
