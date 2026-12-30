import type { Kysely } from "kysely";
import { schemaTypes, identityColumn, boolDefault, jsonDefault, enumCheck, type DatabaseDialect } from "../migration-support/v1";

export function migration(dialect: DatabaseDialect) {
    const d = schemaTypes(dialect);
    return {
        async up(db: Kysely<unknown>) {
            await db.schema.createTable("plans")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("name", d.str(191), col => col.notNull())
                .addColumn("slug", d.str(191), col => col.notNull().unique())
                .addColumn("description", d.text)
                .addColumn("trial_days", d.integer, col => col.notNull().defaultTo(0))
                .addColumn("features", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("metadata", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("is_public", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .addColumn("is_default", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .addColumn("sort_order", d.integer, col => col.notNull().defaultTo(0))
                .addColumn("status", d.str(32), col => col.notNull().defaultTo("draft"))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("deleted_at", d.timestamp)
                .addCheckConstraint("plans_status_check",
                    enumCheck(dialect, "status", ["draft", "active", "archived"]))
                .execute();

            await db.schema.createTable("plan_prices")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("plan_id", d.integer, col => col.notNull().references("plans.id"))
                .addColumn("currency", d.str(3), col => col.notNull())
                .addColumn("amount", d.decimal, col => col.notNull())
                .addColumn("billing_cycle", d.str(32), col => col.notNull())
                .addColumn("billing_provider", d.str(32))
                .addColumn("provider_price_id", d.str(191))
                .addColumn("is_active", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, true)))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addUniqueConstraint("plan_prices_plan_currency_billing_uq", ["plan_id","currency","billing_cycle"])
                .addUniqueConstraint("plan_prices_plan_id_uq", ["plan_id","id"])
                .addCheckConstraint("plan_prices_billing_cycle_check",
                    enumCheck(dialect, "billing_cycle", ["monthly", "quarterly", "semi_annually", "annually"]))
                .execute();

            await db.schema.createTable("tenant_billing_profiles")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("billing_name", d.str(191), col => col.notNull())
                .addColumn("billing_email", d.str(254), col => col.notNull())
                .addColumn("billing_telephone", d.str(32))
                .addColumn("vat_number", d.str(191))
                .addColumn("tax_identification_number", d.str(191))
                .addColumn("billing_address", d.json)
                .addColumn("billing_provider", d.str(32))
                .addColumn("provider_customer_id", d.str(191))
                .addColumn("currency", d.str(3), col => col.notNull())
                .addColumn("tax_exempt", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addUniqueConstraint("tenant_billing_profiles_tenant_uq", ["tenant_id"])
                .execute();

            await db.schema.createTable("tenant_subscriptions")
                .addColumn("id", d.id, col => identityColumn(col, dialect))
                .addColumn("tenant_id", d.integer, col => col.notNull().references("tenants.id"))
                .addColumn("plan_id", d.integer, col => col.notNull().references("plans.id"))
                .addColumn("plan_price_id", d.integer)
                .addForeignKeyConstraint("subscription_price_plan_fk", ["plan_id", "plan_price_id"], "plan_prices", ["plan_id", "id"])
                .addColumn("billing_cycle", d.str(32), col => col.notNull())
                .addColumn("currency", d.str(3), col => col.notNull())
                .addColumn("amount", d.decimal, col => col.notNull())
                .addColumn("billing_provider", d.str(32))
                .addColumn("provider_subscription_id", d.str(191))
                .addColumn("status", d.str(32), col => col.notNull().defaultTo("pending"))
                .addColumn("starts_at", d.timestamp, col => col.notNull())
                .addColumn("ends_at", d.timestamp)
                .addColumn("trial_starts_at", d.timestamp)
                .addColumn("trial_ends_at", d.timestamp)
                .addColumn("current_period_starts_at", d.timestamp)
                .addColumn("current_period_ends_at", d.timestamp)
                .addColumn("next_billing_at", d.timestamp)
                .addColumn("auto_renew", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .addColumn("cancel_at_period_end", d.bool, col => col.notNull().defaultTo(boolDefault(dialect, false)))
                .addColumn("cancelled_at", d.timestamp)
                .addColumn("cancellation_reason", d.text)
                .addColumn("paused_at", d.timestamp)
                .addColumn("resumed_at", d.timestamp)
                .addColumn("metadata", d.json, col => col.notNull().defaultTo(jsonDefault(dialect, {})))
                .addColumn("created_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addColumn("updated_at", d.timestamp, col => col.notNull().defaultTo(d.now))
                .addCheckConstraint("tenant_subscriptions_status_check",
                    enumCheck(dialect, "status", ["pending", "trialing", "active", "past_due", "paused", "cancelled", "expired"]))
                .addCheckConstraint("tenant_subscriptions_billing_cycle_check",
                    enumCheck(dialect, "billing_cycle", ["monthly", "quarterly", "semi_annually", "annually"]))
                .execute();
            await db.schema.createIndex("tenant_subscriptions_tenant_id_status_idx")
                .on("tenant_subscriptions").columns(["tenant_id","status"]).execute();
            await db.schema.createIndex("tenant_subscriptions_plan_id_idx")
                .on("tenant_subscriptions").columns(["plan_id"]).execute();

        },
        async down(db: Kysely<unknown>) {
            await db.schema.dropTable("tenant_subscriptions").execute();
            await db.schema.dropTable("tenant_billing_profiles").execute();
            await db.schema.dropTable("plan_prices").execute();
            await db.schema.dropTable("plans").execute();
        },
    };
}
