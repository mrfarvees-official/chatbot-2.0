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
    NullableJsonColumn,
    JsonValue,
} from "../../types/common";

import type {
    AttributeSource,
    ConditionOperator,
    ConditionValueType,
} from "../../types/pbac";

export interface AuthzPolicyConditionsTable
    extends TimestampColumns {

    id: GeneratedID;

    group_id: ID;

    // Left-hand operand.
    attribute_source: AttributeSource;

    attribute_path: string;

    operator: ConditionOperator;

    // Right-hand operand.
    value_type: ConditionValueType;

    literal_value: NullableJsonColumn<JsonValue>;

    reference_source: AttributeSource | null;

    reference_path: string | null;

    is_negated: Generated<boolean>;

    sort_order: Generated<number>;
}

export type AuthzPolicyCondition =
    Selectable<AuthzPolicyConditionsTable>;

export type NewAuthzPolicyCondition =
    Insertable<AuthzPolicyConditionsTable>;

export type AuthzPolicyConditionUpdate =
    Updateable<AuthzPolicyConditionsTable>;