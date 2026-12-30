import type {
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    GeneratedBoolean,
    TimestampColumns,
    NullableTimestamp,
} from "../types/common";

export interface TenantMembershipRolesTable
    extends TimestampColumns {

    id: GeneratedID;

    tenant_id: ID;
    membership_id: ID;
    role_id: ID;

    assigned_by: ID | null;

    assigned_at: NullableTimestamp;
    expires_at: NullableTimestamp;

    is_active: GeneratedBoolean;

    revoked_at: NullableTimestamp;
    revoked_by: ID | null;
}

export type TenantMembershipRole =
    Selectable<TenantMembershipRolesTable>;

export type NewTenantMembershipRole =
    Insertable<TenantMembershipRolesTable>;

export type TenantMembershipRoleUpdate =
    Updateable<TenantMembershipRolesTable>;