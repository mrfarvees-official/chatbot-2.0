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

export interface AuthzPolicyActionsTable {
    id: GeneratedID;

    policy_id: ID;

    action_id: ID | null;

    action_pattern: string | null;

    match_operator: Generated<MatchOperator>;

    is_excluded: Generated<boolean>;

    created_at: ImmutableTimestamp;
}

export type AuthzPolicyAction =
    Selectable<AuthzPolicyActionsTable>;

export type NewAuthzPolicyAction =
    Insertable<AuthzPolicyActionsTable>;

export type AuthzPolicyActionUpdate =
    Updateable<AuthzPolicyActionsTable>;