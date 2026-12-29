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
    NullableTimestamp,
    GeneratedJsonColumn,
    JsonObject,
} from "../types/common";

export interface TenantFeatureFlagsTable
    extends TimestampColumns {

    id: GeneratedID;

    tenant_id: ID;

    feature_key: string;

    is_enabled: Generated<boolean>;

    configuration: GeneratedJsonColumn<JsonObject>;

    enabled_at: NullableTimestamp;
    expires_at: NullableTimestamp;

    updated_by: ID | null;
}

export type TenantFeatureFlag =
    Selectable<TenantFeatureFlagsTable>;

export type NewTenantFeatureFlag =
    Insertable<TenantFeatureFlagsTable>;

export type TenantFeatureFlagUpdate =
    Updateable<TenantFeatureFlagsTable>;