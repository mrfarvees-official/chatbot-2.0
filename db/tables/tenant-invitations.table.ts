import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    Timestamp,
    NullableTimestamp,
    TimestampColumns,
} from "../types/common";

import type {
    InvitationStatus,
} from "../types/enums";

export interface TenantInvitationsTable
    extends TimestampColumns {

    id: GeneratedID;

    tenant_id: ID;
    role_id: ID;

    invited_by: ID;

    email: string;

    token_hash: string;

    status: Generated<InvitationStatus>;

    expires_at: Timestamp;

    accepted_at: NullableTimestamp;
    accepted_by: ID | null;

    revoked_at: NullableTimestamp;
    revoked_by: ID | null;
}

export type TenantInvitation =
    Selectable<TenantInvitationsTable>;

export type NewTenantInvitation =
    Insertable<TenantInvitationsTable>;

export type TenantInvitationUpdate =
    Updateable<TenantInvitationsTable>;