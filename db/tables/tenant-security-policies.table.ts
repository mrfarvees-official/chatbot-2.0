import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    TimestampColumns,
    GeneratedJsonColumn,
} from "../types/common";

import type {
    PasswordPolicy,
    SessionPolicy,
    LoginPolicy,
    NetworkPolicy,
    ApiSecurityPolicy,
    DataRetentionPolicy,
} from "../types/configuration";

export interface TenantSecurityPoliciesTable
    extends TimestampColumns {

    tenant_id: ID;

    password_policy:
        GeneratedJsonColumn<PasswordPolicy>;

    session_policy:
        GeneratedJsonColumn<SessionPolicy>;

    login_policy:
        GeneratedJsonColumn<LoginPolicy>;

    network_policy:
        GeneratedJsonColumn<NetworkPolicy>;

    api_policy:
        GeneratedJsonColumn<ApiSecurityPolicy>;

    retention_policy:
        GeneratedJsonColumn<DataRetentionPolicy>;

    version: Generated<number>;

    updated_by: ID | null;
}

export type TenantSecurityPolicy =
    Selectable<TenantSecurityPoliciesTable>;

export type NewTenantSecurityPolicy =
    Insertable<TenantSecurityPoliciesTable>;

export type TenantSecurityPolicyUpdate =
    Updateable<TenantSecurityPoliciesTable>;