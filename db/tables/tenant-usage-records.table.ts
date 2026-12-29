import type {
    Selectable,
    Insertable,
} from "kysely";

import type {
    ID,
    GeneratedUUID,
    BigInteger,
    Timestamp,
    ImmutableTimestamp,
    GeneratedJsonColumn,
    JsonObject,
} from "../types/common";

import type {
    UsageMetric,
} from "../types/enums";

export interface TenantUsageRecordsTable {
    id: GeneratedUUID;

    tenant_id: ID;
    application_id: ID | null;
    user_id: ID | null;
    api_client_id: ID | null;

    metric: UsageMetric;

    quantity: BigInteger;

    idempotency_key: string;

    reference_type: string | null;
    reference_id: string | null;

    metadata: GeneratedJsonColumn<JsonObject>;

    recorded_at: Timestamp;
    created_at: ImmutableTimestamp;
}

export type TenantUsageRecord =
    Selectable<TenantUsageRecordsTable>;

export type NewTenantUsageRecord =
    Insertable<TenantUsageRecordsTable>;