import type {
    Selectable,
    Insertable,
} from "kysely";

import type {
    ID,
    GeneratedUUID,
    ImmutableTimestamp,
    NullableJsonColumn,
    GeneratedJsonColumn,
    JsonObject,
} from "../types/common";

import type {
    AuditActorType,
    AuditOutcome,
    AuditSeverity,
} from "../types/enums";

export interface TenantAuditLogsTable {
    id: GeneratedUUID;

    tenant_id: ID;

    application_id: ID | null;

    actor_type: AuditActorType;
    actor_id: string | null;

    action: string;

    resource_type: string;
    resource_id: string | null;

    description: string | null;

    old_values: NullableJsonColumn<JsonObject>;
    new_values: NullableJsonColumn<JsonObject>;

    ip_address: string | null;
    user_agent: string | null;

    request_id: string | null;
    correlation_id: string | null;

    outcome: AuditOutcome;
    severity: AuditSeverity;

    metadata: GeneratedJsonColumn<JsonObject>;

    created_at: ImmutableTimestamp;
}

export type TenantAuditLog =
    Selectable<TenantAuditLogsTable>;

export type NewTenantAuditLog =
    Insertable<TenantAuditLogsTable>;