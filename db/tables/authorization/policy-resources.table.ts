import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    ImmutableTimestamp,
} from "../../types/common";

import type {
    MatchOperator,
} from "../../types/pbac";

export interface AuthzPolicyResourcesTable {
    id: GeneratedID;

    policy_id: ID;

    resource_id: ID | null;

    resource_pattern: string | null;

    // Specific business resource instance.
    resource_instance_id: string | null;

    match_operator: Generated<MatchOperator>;

    is_excluded: Generated<boolean>;

    created_at: ImmutableTimestamp;
}

export type AuthzPolicyResource =
    Selectable<AuthzPolicyResourcesTable>;

export type NewAuthzPolicyResource =
    Insertable<AuthzPolicyResourcesTable>;

export type AuthzPolicyResourceUpdate =
    Updateable<AuthzPolicyResourcesTable>;