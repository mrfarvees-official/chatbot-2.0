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
    NullableTimestamp,
} from "../types/common";

export interface ApplicationAllowedOriginsTable
    extends TimestampColumns {

    id: GeneratedID;

    application_id: ID;

    origin: string;

    is_active: Generated<boolean>;

    verified_at: NullableTimestamp;

    created_by: ID | null;
}

export type ApplicationAllowedOrigin =
    Selectable<ApplicationAllowedOriginsTable>;

export type NewApplicationAllowedOrigin =
    Insertable<ApplicationAllowedOriginsTable>;

export type ApplicationAllowedOriginUpdate =
    Updateable<ApplicationAllowedOriginsTable>;