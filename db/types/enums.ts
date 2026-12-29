export type TenantStatus =
    | "pending"
    | "provisioning"
    | "active"
    | "suspended"
    | "inactive"
    | "terminated";

export type UserStatus =
    | "pending"
    | "active"
    | "suspended"
    | "inactive"
    | "locked";

export type MembershipStatus =
    | "invited"
    | "active"
    | "suspended"
    | "revoked";

export type InvitationStatus =
    | "pending"
    | "accepted"
    | "expired"
    | "revoked";

export type BillingCycle =
    | "monthly"
    | "quarterly"
    | "semi_annually"
    | "annually";

export type SubscriptionStatus =
    | "pending"
    | "trialing"
    | "active"
    | "past_due"
    | "paused"
    | "cancelled"
    | "expired";

export type BillingProvider =
    | "stripe"
    | "paddle"
    | "paypal"
    | "payhere"
    | "manual";

export type PlanStatus =
    | "draft"
    | "active"
    | "archived";

export type RoleScope =
    | "platform"
    | "tenant";

export type FiscalYearStartMonth =
    | 1 | 2 | 3 | 4
    | 5 | 6 | 7 | 8
    | 9 | 10 | 11 | 12;

export type WeekStartDay =
    | 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type TimeFormat =
    | "12h"
    | "24h";

export type DateFormat =
    | "YYYY-MM-DD"
    | "DD-MM-YYYY"
    | "MM-DD-YYYY"
    | "DD/MM/YYYY"
    | "MM/DD/YYYY";

export type ThemeMode =
    | "light"
    | "dark"
    | "system";

export type ApplicationEnvironment =
    | "development"
    | "staging"
    | "production";

export type ApplicationStatus =
    | "pending"
    | "active"
    | "disabled"
    | "suspended";

export type ApplicationType =
    | "website"
    | "web_application"
    | "mobile_application"
    | "desktop_application"
    | "backend_service";

export type ApiClientStatus =
    | "active"
    | "disabled"
    | "revoked"
    | "expired";

export type ApiSecretStatus =
    | "active"
    | "retiring"
    | "revoked";

export type ApiAuthenticationType =
    | "hmac"
    | "api_key"
    | "oauth2";

export type HmacAlgorithm =
    | "sha256"
    | "sha384"
    | "sha512";

export type UsageMetric =
    | "users"
    | "applications"
    | "storage_bytes"
    | "api_requests"
    | "ai_requests"
    | "input_tokens"
    | "output_tokens"
    | "embedding_tokens"
    | "knowledge_bases"
    | "documents"
    | "vector_embeddings"
    | "mcp_connections"
    | "mcp_tool_calls"
    | "dom_executions"
    | "guided_tours"
    | "conversations"
    | "messages"
    | "file_uploads"
    | "web_search_requests";

export type UsagePeriod =
    | "hourly"
    | "daily"
    | "monthly"
    | "annually"
    | "billing_cycle"
    | "lifetime";

export type AuditActorType =
    | "user"
    | "api_client"
    | "service"
    | "system";

export type AuditOutcome =
    | "success"
    | "failure"
    | "denied";

export type AuditSeverity =
    | "info"
    | "warning"
    | "error"
    | "critical";