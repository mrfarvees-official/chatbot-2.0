import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    NullableBigInteger,
    TimestampColumns,
} from "../types/common";

import type {
    UsageMetric,
    UsagePeriod,
} from "../types/enums";

export interface TenantUsageLimitsTable
    extends TimestampColumns {

    id: GeneratedID;

    tenant_id: ID;

    metric: UsageMetric;

    soft_limit: NullableBigInteger;
    hard_limit: NullableBigInteger;

    period: UsagePeriod;

    allow_overage: Generated<boolean>;
    is_active: Generated<boolean>;
}

export type TenantUsageLimit =
    Selectable<TenantUsageLimitsTable>;

export type NewTenantUsageLimit =
    Insertable<TenantUsageLimitsTable>;

export type TenantUsageLimitUpdate =
    Updateable<TenantUsageLimitsTable>;