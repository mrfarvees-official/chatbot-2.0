import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    GeneratedID,
    AuditableColumns,
    NullableTimestamp,
    CountryCode,
} from "../types/common";

import type {
    TenantStatus,
} from "../types/enums";

export interface TenantTable extends AuditableColumns {
    id: GeneratedID;

    slug: string;
    name: string;
    legal_name: string | null;

    registration_number: string | null;

    email: string;
    telephone_primary: string | null;
    telephone_secondary: string | null;
    website: string | null;

    address_line1: string | null;
    address_line2: string | null;
    address_line3: string | null;

    city: string | null;
    state: string | null;
    postal_code: string | null;
    country_code: CountryCode;

    status: Generated<TenantStatus>;

    suspended_at: NullableTimestamp;
    suspension_reason: string | null;

    terminated_at: NullableTimestamp;
    purge_after: NullableTimestamp;
}

export type Tenant = Selectable<TenantTable>;
export type NewTenant = Insertable<TenantTable>;
export type TenantUpdate = Updateable<TenantTable>;