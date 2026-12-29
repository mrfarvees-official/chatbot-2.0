import type {
    DateFormat,
    TimeFormat,
    ThemeMode,
    WeekStartDay,
} from "./enums";

import type {
    CountryCode,
    JsonObject,
} from "./common";

export interface Address {
    address_line1: string;
    address_line2?: string;
    address_line3?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country_code: CountryCode;
}

export interface BrandColors {
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
    foreground?: string;
    success?: string;
    warning?: string;
    error?: string;
    border?: string;
    muted?: string;
}

export interface TypographySettings {
    font_family?: string;
    heading_font_family?: string;
    font_size?: number;
    font_weight?: number;
}

export interface BrandingConfiguration {
    colors: BrandColors;
    typography?: TypographySettings;
    theme?: ThemeMode;
    border_radius?: number;
    custom_css?: string;
}

export interface NotificationSettings {
    email: boolean;
    sms: boolean;
    push: boolean;
    in_app: boolean;
    billing_notifications: boolean;
    security_notifications: boolean;
    usage_limit_notifications: boolean;
    product_updates: boolean;
}

export interface LocalizationSettings {
    date_format: DateFormat;
    time_format: TimeFormat;
    week_starts_on: WeekStartDay;
    decimal_separator: "." | ",";
    thousands_separator: "," | "." | " ";
}

export interface PasswordPolicy {
    min_length: number;
    require_uppercase: boolean;
    require_lowercase: boolean;
    require_number: boolean;
    require_special_character: boolean;
    prevent_password_reuse: number;
    password_expiry_days: number | null;
}

export interface SessionPolicy {
    idle_timeout_minutes: number;
    absolute_timeout_minutes: number;
    max_concurrent_sessions: number | null;
    remember_me_enabled: boolean;
    remember_me_days: number;
    revoke_on_password_change: boolean;
}

export interface LoginPolicy {
    max_failed_attempts: number;
    lockout_duration_minutes: number;
    require_email_verification: boolean;
    require_mfa: boolean;
    allow_social_login: boolean;
    allow_password_login: boolean;
}

export interface NetworkPolicy {
    ip_allowlist_enabled: boolean;
    allowed_ip_addresses: string[];
    blocked_ip_addresses: string[];
    allowed_email_domains: string[];
    blocked_email_domains: string[];
}

export interface ApiSecurityPolicy {
    require_https: boolean;
    require_hmac: boolean;
    timestamp_tolerance_seconds: number;
    nonce_ttl_seconds: number;
    rate_limit_per_minute: number;
    max_request_size_bytes: number;
}

export interface DataRetentionPolicy {
    conversation_retention_days: number | null;
    audit_log_retention_days: number;
    deleted_data_retention_days: number;
    document_retention_days: number | null;
}

export interface TenantSecurityConfiguration {
    password: PasswordPolicy;
    session: SessionPolicy;
    login: LoginPolicy;
    network: NetworkPolicy;
    api: ApiSecurityPolicy;
    retention: DataRetentionPolicy;
}

export interface TenantFeatureFlags {
    chatbot: boolean;
    rag: boolean;
    mcp: boolean;
    guided_tours: boolean;
    dom_discovery: boolean;
    dom_highlighting: boolean;
    dom_execution: boolean;
    web_search: boolean;
    file_uploads: boolean;
    document_processing: boolean;
    image_processing: boolean;
    voice_input: boolean;
    voice_output: boolean;
    conversation_memory: boolean;
    custom_tools: boolean;
    human_approval: boolean;
    analytics: boolean;
    audit_logs: boolean;
    custom_branding: boolean;
    api_access: boolean;
    webhooks: boolean;
    sso: boolean;

    [feature: string]: boolean;
}

export interface ChatbotConfiguration {
    display_name: string;
    welcome_message: string;
    placeholder: string;

    position:
        | "bottom-right"
        | "bottom-left";

    theme: ThemeMode;

    enable_streaming: boolean;
    enable_markdown: boolean;
    enable_file_uploads: boolean;
    enable_conversation_history: boolean;
    enable_clear_conversation: boolean;

    max_message_length: number;
    max_history_messages: number;

    suggested_prompts: string[];
}

export interface ApplicationConfiguration {
    chatbot: ChatbotConfiguration;

    metadata?: JsonObject;
}

export interface RateLimitConfiguration {
    requests_per_second?: number;
    requests_per_minute?: number;
    requests_per_hour?: number;
    requests_per_day?: number;
    burst_limit?: number;
}