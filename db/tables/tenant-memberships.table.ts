import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    GeneratedBoolean,
    AuditableColumns,
    NullableTimestamp,
} from "../types/common";

import type {
    MembershipStatus,
} from "../types/enums";

export interface TenantMembershipsTable
    extends AuditableColumns {

    id: GeneratedID;

    tenant_id: ID;
    user_id: ID;

    is_owner: GeneratedBoolean;

    status: Generated<MembershipStatus>;

    invited_by: ID | null;

    invited_at: NullableTimestamp;
    joined_at: NullableTimestamp;

    last_active_at: NullableTimestamp;

    suspended_at: NullableTimestamp;
    suspension_reason: string | null;
}

export type TenantMembership =
    Selectable<TenantMembershipsTable>;

export type NewTenantMembership =
    Insertable<TenantMembershipsTable>;

export type TenantMembershipUpdate =
    Updateable<TenantMembershipsTable>;
