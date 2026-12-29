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
    CurrencyCode,
    NullableJsonColumn,
} from "../types/common";

import type {
    BillingProvider,
} from "../types/enums";

import type {
    Address,
} from "../types/configuration";

export interface TenantBillingProfilesTable
    extends TimestampColumns {

    id: GeneratedID;

    tenant_id: ID;

    billing_name: string;
    billing_email: string;
    billing_telephone: string | null;

    vat_number: string | null;
    tax_identification_number: string | null;

    billing_address: NullableJsonColumn<Address>;

    billing_provider: BillingProvider | null;
    provider_customer_id: string | null;

    currency: CurrencyCode;

    tax_exempt: Generated<boolean>;
}

export type TenantBillingProfile =
    Selectable<TenantBillingProfilesTable>;

export type NewTenantBillingProfile =
    Insertable<TenantBillingProfilesTable>;

export type TenantBillingProfileUpdate =
    Updateable<TenantBillingProfilesTable>;