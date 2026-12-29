import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    GeneratedID,
    TimestampColumns,
    GeneratedJsonColumn,
    JsonObject,
} from "../../types/common";

export interface AuthzActionsTable
    extends TimestampColumns {

    id: GeneratedID;

    key: string;
    name: string;

    description: string | null;

    category: string | null;

    is_sensitive: Generated<boolean>;
    is_system: Generated<boolean>;
    is_active: Generated<boolean>;

    metadata: GeneratedJsonColumn<JsonObject>;
}

export type AuthzAction =
    Selectable<AuthzActionsTable>;

export type NewAuthzAction =
    Insertable<AuthzActionsTable>;

export type AuthzActionUpdate =
    Updateable<AuthzActionsTable>;