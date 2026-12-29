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
    GeneratedJsonColumn,
    JsonObject,
} from "../../types/common";

export interface AuthzResourcesTable
    extends TimestampColumns {

    id: GeneratedID;

    parent_id: ID | null;

    key: string;
    name: string;

    description: string | null;

    category: string | null;

    is_sensitive: Generated<boolean>;
    is_system: Generated<boolean>;
    is_active: Generated<boolean>;

    metadata: GeneratedJsonColumn<JsonObject>;
}

export type AuthzResource =
    Selectable<AuthzResourcesTable>;

export type NewAuthzResource =
    Insertable<AuthzResourcesTable>;

export type AuthzResourceUpdate =
    Updateable<AuthzResourcesTable>;