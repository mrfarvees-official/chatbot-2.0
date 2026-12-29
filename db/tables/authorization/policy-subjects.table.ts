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
} from "../../types/common";

import type {
    PolicySubjectType,
} from "../../types/pbac";

export interface AuthzPolicySubjectsTable
    extends TimestampColumns {

    id: GeneratedID;

    policy_id: ID;

    subject_type: PolicySubjectType;

    // Populated according to subject_type.
    user_id: ID | null;
    role_id: ID | null;
    membership_id: ID | null;
    api_client_id: ID | null;
    service_key: string | null;

    is_excluded: Generated<boolean>;
}

export type AuthzPolicySubject =
    Selectable<AuthzPolicySubjectsTable>;

export type NewAuthzPolicySubject =
    Insertable<AuthzPolicySubjectsTable>;

export type AuthzPolicySubjectUpdate =
    Updateable<AuthzPolicySubjectsTable>;