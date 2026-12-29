import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    GeneratedUUID,
    AuditableColumns,
    NullableTimestamp,
    GeneratedJsonColumn,
} from "../types/common";

import type {
    ApiClientStatus,
    ApiAuthenticationType,
} from "../types/enums";

import type {
    RateLimitConfiguration,
} from "../types/configuration";

export interface TenantApiClientsTable
    extends AuditableColumns {

    id: GeneratedID;

    tenant_id: ID;
    application_id: ID | null;

    client_id: GeneratedUUID;

    name: string;
    description: string | null;

    authentication_type: ApiAuthenticationType;

    scopes: GeneratedJsonColumn<string[]>;

    allowed_ip_addresses:
        GeneratedJsonColumn<string[]>;

    rate_limits: GeneratedJsonColumn<
        RateLimitConfiguration
    >;

    status: Generated<ApiClientStatus>;

    expires_at: NullableTimestamp;
    last_used_at: NullableTimestamp;

    revoked_at: NullableTimestamp;
    revoked_by: ID | null;

    created_by: ID | null;
}

export type TenantApiClient =
    Selectable<TenantApiClientsTable>;

export type NewTenantApiClient =
    Insertable<TenantApiClientsTable>;

export type TenantApiClientUpdate =
    Updateable<TenantApiClientsTable>;