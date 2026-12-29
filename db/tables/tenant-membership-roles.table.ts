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
} from "../types/common";

export interface TenantMembershipRolesTable
    extends TimestampColumns {

    id: GeneratedID;

    membership_id: ID;
    role_id: ID;

    assigned_by: ID | null;

    assigned_at: NullableTimestamp;
    expires_at: NullableTimestamp;

    is_active: Generated<boolean>;

    revoked_at: NullableTimestamp;
    revoked_by: ID | null;
}

export type TenantMembershipRole =
    Selectable<TenantMembershipRolesTable>;

export type NewTenantMembershipRole =
    Insertable<TenantMembershipRolesTable>;

export type TenantMembershipRoleUpdate =
    Updateable<TenantMembershipRolesTable>;