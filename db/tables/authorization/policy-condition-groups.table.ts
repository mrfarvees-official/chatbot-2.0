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
    LogicalOperator,
} from "../../types/pbac";

export interface AuthzPolicyConditionGroupsTable
    extends TimestampColumns {

    id: GeneratedID;

    policy_id: ID;

    parent_group_id: ID | null;

    name: string | null;

    operator: LogicalOperator;

    is_negated: Generated<boolean>;

    sort_order: Generated<number>;
}

export type AuthzPolicyConditionGroup =
    Selectable<AuthzPolicyConditionGroupsTable>;

export type NewAuthzPolicyConditionGroup =
    Insertable<AuthzPolicyConditionGroupsTable>;

export type AuthzPolicyConditionGroupUpdate =
    Updateable<AuthzPolicyConditionGroupsTable>;