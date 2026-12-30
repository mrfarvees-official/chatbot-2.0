import type {
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
    GeneratedBoolean,
    AuditableColumns,
} from "../types/common";

export type RoleScope =
    | "platform"
    | "tenant";

export interface RolesTable
    extends AuditableColumns {

    id: GeneratedID;

    tenant_id: ID | null;

    name: string;
    slug: string;

    description: string | null;

    scope: RoleScope;
    scope_id: ID;

    is_system: GeneratedBoolean;
    is_protected: GeneratedBoolean;
    is_default: GeneratedBoolean;
    is_active: GeneratedBoolean;
}

export type Role = Selectable<RolesTable>;
export type NewRole = Insertable<RolesTable>;
export type RoleUpdate = Updateable<RolesTable>;