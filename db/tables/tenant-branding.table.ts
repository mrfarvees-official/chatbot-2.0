import type {
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    TimestampColumns,
    GeneratedJsonColumn,
} from "../types/common";

import type {
    BrandingConfiguration,
} from "../types/configuration";

export interface TenantBrandingTable
    extends TimestampColumns {

    tenant_id: ID;

    display_name: string | null;
    tagline: string | null;

    logo_url: string | null;
    dark_logo_url: string | null;
    favicon_url: string | null;

    support_email: string | null;
    support_url: string | null;

    privacy_policy_url: string | null;
    terms_of_service_url: string | null;

    configuration: GeneratedJsonColumn<
        BrandingConfiguration
    >;
}

export type TenantBranding =
    Selectable<TenantBrandingTable>;

export type NewTenantBranding =
    Insertable<TenantBrandingTable>;

export type TenantBrandingUpdate =
    Updateable<TenantBrandingTable>;