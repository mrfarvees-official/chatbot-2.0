import type { Generated } from "kysely";
import type { Timestamp, NullableTimestamp } from "./types/common";
import type {
    TenantTable,
    UsersTable,
    RolesTable,
    UserSessionsTable,

    TenantMembershipsTable,
    TenantMembershipRolesTable,
    TenantInvitationsTable,

    PlansTable,
    PlanPricesTable,
    TenantSubscriptionsTable,
    TenantBillingProfilesTable,

    TenantSettingsTable,
    TenantBrandingTable,
    TenantSecurityPoliciesTable,
    TenantFeatureFlagsTable,

    TenantUsageLimitsTable,
    TenantUsageRecordsTable,

    TenantApplicationsTable,
    ApplicationAllowedOriginsTable,

    TenantApiClientsTable,
    TenantApiSecretsTable,

    TenantAuditLogsTable,

    AuthzActionsTable,
    AuthzResourcesTable,
    AuthzPoliciesTable,
    AuthzPolicySubjectsTable,
    AuthzPolicyActionsTable,
    AuthzPolicyResourcesTable,
    AuthzPolicyConditionGroupsTable,
    AuthzPolicyConditionsTable,
    AuthzDecisionLogsTable,
} from "./tables";

export interface Database {

    // Identity
    tenants: TenantTable;
    users: UsersTable;
    user_sessions: UserSessionsTable;
    

    // Subject grouping
    roles: RolesTable;
    tenant_memberships: TenantMembershipsTable;
    tenant_membership_roles: TenantMembershipRolesTable;
    tenant_invitations: TenantInvitationsTable;
    customer_invitations: {
        id: Generated<number>;
        email: string;
        token_hash: string;
        invited_by: number;
        expires_at: Timestamp;
        accepted_at: NullableTimestamp;
        revoked_at: NullableTimestamp;
        tenant_id: number | null;
    };

    // Policy-based authorization
    authz_actions: AuthzActionsTable;
    authz_resources: AuthzResourcesTable;

    authz_policies: AuthzPoliciesTable;

    authz_policy_subjects: AuthzPolicySubjectsTable;
    authz_policy_actions: AuthzPolicyActionsTable;
    authz_policy_resources: AuthzPolicyResourcesTable;

    authz_policy_condition_groups:
        AuthzPolicyConditionGroupsTable;

    authz_policy_conditions:
        AuthzPolicyConditionsTable;

    authz_decision_logs: AuthzDecisionLogsTable;

    // Subscription and billing
    plans: PlansTable;
    plan_prices: PlanPricesTable;
    tenant_subscriptions: TenantSubscriptionsTable;
    tenant_billing_profiles: TenantBillingProfilesTable;

    // Tenant configuration
    tenant_settings: TenantSettingsTable;
    tenant_branding: TenantBrandingTable;
    tenant_security_policies: TenantSecurityPoliciesTable;
    tenant_feature_flags: TenantFeatureFlagsTable;

    // Usage management
    tenant_usage_limits: TenantUsageLimitsTable;
    tenant_usage_records: TenantUsageRecordsTable;

    // Applications
    tenant_applications: TenantApplicationsTable;
    application_allowed_origins: ApplicationAllowedOriginsTable;

    // API authentication
    tenant_api_clients: TenantApiClientsTable;
    tenant_api_secrets: TenantApiSecretsTable;

    // Auditing
    tenant_audit_logs: TenantAuditLogsTable;
}