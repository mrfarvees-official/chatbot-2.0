import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    TimestampColumns,
    CurrencyCode,
    LocaleCode,
    TimeZone,
    GeneratedJsonColumn,
    JsonObject,
} from "../types/common";

import type {
    FiscalYearStartMonth,
    ThemeMode,
} from "../types/enums";

import type {
    NotificationSettings,
    LocalizationSettings,
} from "../types/configuration";

export interface TenantSettingsTable
    extends TimestampColumns {

    tenant_id: ID;

    time_zone: Generated<TimeZone>;
    currency: Generated<CurrencyCode>;
    locale: Generated<LocaleCode>;

    fiscal_year_start_month:
        Generated<FiscalYearStartMonth>;

    theme: Generated<ThemeMode>;

    localization: GeneratedJsonColumn<
        LocalizationSettings
    >;

    notifications: GeneratedJsonColumn<
        NotificationSettings
    >;

    custom_settings: GeneratedJsonColumn<JsonObject>;
}

export type TenantSettings =
    Selectable<TenantSettingsTable>;

export type NewTenantSettings =
    Insertable<TenantSettingsTable>;

export type TenantSettingsUpdate =
    Updateable<TenantSettingsTable>;