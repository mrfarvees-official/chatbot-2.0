import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    TimestampColumns,
    Timestamp,
    NullableTimestamp,
    CurrencyCode,
    Decimal,
    GeneratedJsonColumn,
    JsonObject,
} from "../types/common";

import type {
    BillingCycle,
    BillingProvider,
    SubscriptionStatus,
} from "../types/enums";

export interface TenantSubscriptionsTable
    extends TimestampColumns {

    id: GeneratedID;

    tenant_id: ID;

    plan_id: ID;
    plan_price_id: ID | null;

    billing_cycle: BillingCycle;

    currency: CurrencyCode;
    amount: Decimal;

    billing_provider: BillingProvider | null;
    provider_subscription_id: string | null;

    status: Generated<SubscriptionStatus>;

    starts_at: Timestamp;
    ends_at: NullableTimestamp;

    trial_starts_at: NullableTimestamp;
    trial_ends_at: NullableTimestamp;

    current_period_starts_at: NullableTimestamp;
    current_period_ends_at: NullableTimestamp;

    next_billing_at: NullableTimestamp;

    auto_renew: Generated<boolean>;
    cancel_at_period_end: Generated<boolean>;

    cancelled_at: NullableTimestamp;
    cancellation_reason: string | null;

    paused_at: NullableTimestamp;
    resumed_at: NullableTimestamp;

    metadata: GeneratedJsonColumn<JsonObject>;
}

export type TenantSubscription =
    Selectable<TenantSubscriptionsTable>;

export type NewTenantSubscription =
    Insertable<TenantSubscriptionsTable>;

export type TenantSubscriptionUpdate =
    Updateable<TenantSubscriptionsTable>;