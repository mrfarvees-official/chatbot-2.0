import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    GeneratedUUID,
    AuditableColumns,
    NullableTimestamp,
    GeneratedJsonColumn,
} from "../types/common";

import type {
    ApplicationType,
    ApplicationStatus,
    ApplicationEnvironment,
} from "../types/enums";

import type {
    ApplicationConfiguration,
} from "../types/configuration";

export interface TenantApplicationsTable
    extends AuditableColumns {

    id: GeneratedID;

    tenant_id: ID;

    public_id: GeneratedUUID;

    name: string;
    slug: string;
    description: string | null;

    application_type: ApplicationType;

    environment: ApplicationEnvironment;

    website_url: string | null;

    configuration: GeneratedJsonColumn<
        ApplicationConfiguration
    >;

    status: Generated<ApplicationStatus>;

    last_connected_at: NullableTimestamp;

    created_by: ID | null;
}

export type TenantApplication =
    Selectable<TenantApplicationsTable>;

export type NewTenantApplication =
    Insertable<TenantApplicationsTable>;

export type TenantApplicationUpdate =
    Updateable<TenantApplicationsTable>;