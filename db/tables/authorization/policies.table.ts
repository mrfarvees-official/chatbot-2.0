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
} from "../../types/common";

import type {
    PolicyEffect,
    PolicyStatus,
    PolicyScope,
    PolicyPriority,
    PolicyObligation,
    PolicyMetadata,
} from "../../types/pbac";

export interface AuthzPoliciesTable
    extends AuditableColumns {

    id: GeneratedID;

    public_id: GeneratedUUID;

    tenant_id: ID | null;
    application_id: ID | null;

    name: string;
    slug: string;

    description: string | null;

    scope: PolicyScope;

    effect: PolicyEffect;

    priority: Generated<PolicyPriority>;

    status: Generated<PolicyStatus>;

    is_system: Generated<boolean>;

    // Platform-managed policy that tenants cannot modify.
    is_protected: Generated<boolean>;

    version: Generated<number>;

    valid_from: NullableTimestamp;
    valid_until: NullableTimestamp;

    obligations: GeneratedJsonColumn<
        PolicyObligation[]
    >;

    metadata: GeneratedJsonColumn<PolicyMetadata>;

    created_by: ID | null;
    updated_by: ID | null;
    published_by: ID | null;

    published_at: NullableTimestamp;
}

export type AuthzPolicy =
    Selectable<AuthzPoliciesTable>;

export type NewAuthzPolicy =
    Insertable<AuthzPoliciesTable>;

export type AuthzPolicyUpdate =
    Updateable<AuthzPoliciesTable>;