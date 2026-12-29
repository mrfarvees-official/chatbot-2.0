import type {
    Selectable,
    Insertable,
} from "kysely";

import type {
    ID,
    GeneratedUUID,
    ImmutableTimestamp,
    GeneratedJsonColumn,
    JsonObject,
} from "../../types/common";

import type {
    PolicyEffect,
    DecisionReason,
    PolicySubjectType,
    PolicyObligation,
} from "../../types/pbac";

export interface AuthzDecisionLogsTable {
    id: GeneratedUUID;

    tenant_id: ID | null;
    application_id: ID | null;

    request_id: string;
    correlation_id: string | null;

    subject_type: PolicySubjectType;
    subject_id: string | null;

    action_key: string;

    resource_key: string;
    resource_instance_id: string | null;

    effect: PolicyEffect;
    reason: DecisionReason;

    matched_policy_ids: GeneratedJsonColumn<ID[]>;

    winning_policy_ids: GeneratedJsonColumn<ID[]>;

    policy_versions: GeneratedJsonColumn<
        Record<string, number>
    >;

    obligations: GeneratedJsonColumn<
        PolicyObligation[]
    >;

    evaluation_time_ms: number;

    context: GeneratedJsonColumn<JsonObject>;

    created_at: ImmutableTimestamp;
}

export type AuthzDecisionLog =
    Selectable<AuthzDecisionLogsTable>;

export type NewAuthzDecisionLog =
    Insertable<AuthzDecisionLogsTable>;