import type {
    ID,
    JsonValue,
    JsonObject,
} from "./common";

export type PolicyEffect =
    | "allow"
    | "deny";

export type PolicyStatus =
    | "draft"
    | "active"
    | "disabled"
    | "archived";

export type PolicyScope =
    | "platform"
    | "tenant"
    | "application";

export type PolicyPriority =
    | 100  // Low
    | 200  // Medium
    | 300  // High
    | 400; // Critical

export const PolicyPriorities = {
    LOW: 100,
    MEDIUM: 200,
    HIGH: 300,
    CRITICAL: 400,
} as const;

export type PolicySubjectType =
    | "any"
    | "user"
    | "role"
    | "membership"
    | "api_client"
    | "service"
    | "anonymous"
    | "authenticated";

export type LogicalOperator =
    | "and"
    | "or";

export type ConditionOperator =
    | "eq"
    | "neq"
    | "gt"
    | "gte"
    | "lt"
    | "lte"
    | "in"
    | "not_in"
    | "contains"
    | "not_contains"
    | "contains_any"
    | "contains_all"
    | "exists"
    | "not_exists"
    | "between"
    | "starts_with"
    | "ends_with"
    | "regex"
    | "ip_in_cidr";

export type AttributeSource =
    | "subject"
    | "resource"
    | "action"
    | "environment"
    | "tenant"
    | "application"
    | "subscription";

export type MatchOperator =
    | "exact"
    | "prefix"
    | "wildcard";

export type ConditionValueType =
    | "literal"
    | "attribute";

export type DecisionReason =
    | "policy_allowed"
    | "policy_denied"
    | "no_matching_policy"
    | "condition_not_met"
    | "tenant_mismatch"
    | "invalid_subject"
    | "invalid_resource"
    | "invalid_action"
    | "subscription_restricted"
    | "feature_disabled"
    | "approval_required"
    | "evaluation_error";

export type PolicyObligationType =
    | "require_approval"
    | "require_mfa"
    | "audit"
    | "mask_fields"
    | "rate_limit";

export interface AttributeReference {
    source: AttributeSource;
    path: string;
}

export interface PolicyObligation {
    type: PolicyObligationType;
    configuration: JsonObject;
}

export interface PolicyMetadata {
    tags?: string[];
    category?: string;
    documentation_url?: string;
}

export interface AuthorizationSubject {
    type:
        | "user"
        | "api_client"
        | "service"
        | "anonymous";

    id: string | null;

    tenant_id: ID | null;
    membership_id: ID | null;

    role_ids: ID[];

    authenticated: boolean;

    attributes: JsonObject;
}

export interface AuthorizationResource {
    type: string;

    id: string | null;

    tenant_id: ID | null;
    application_id: ID | null;

    owner_id: string | null;

    attributes: JsonObject;
}

export interface AuthorizationAction {
    key: string;
    attributes: JsonObject;
}

export interface AuthorizationEnvironment {
    timestamp: string;
    ip_address: string | null;
    origin: string | null;

    request_id: string;
    correlation_id: string | null;

    mfa_verified: boolean;

    attributes: JsonObject;
}

export interface AuthorizationRequest {
    subject: AuthorizationSubject;
    resource: AuthorizationResource;
    action: AuthorizationAction;
    environment: AuthorizationEnvironment;

    tenant: JsonObject | null;
    application: JsonObject | null;
    subscription: JsonObject | null;
}

export interface ConditionEvaluationResult {
    condition_id: ID;
    matched: boolean;
    actual_value?: JsonValue;
    reason?: string;
}

export interface PolicyEvaluationResult {
    policy_id: ID;
    effect: PolicyEffect;
    priority: PolicyPriority;

    subject_matched: boolean;
    action_matched: boolean;
    resource_matched: boolean;
    conditions_matched: boolean;

    matched: boolean;

    conditions: ConditionEvaluationResult[];
}

export interface AuthorizationDecision {
    allowed: boolean;

    effect: PolicyEffect;
    reason: DecisionReason;

    matched_policy_ids: ID[];
    winning_policy_ids: ID[];

    obligations: PolicyObligation[];

    evaluation_time_ms: number;
}