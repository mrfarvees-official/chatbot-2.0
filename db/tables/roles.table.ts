import type {
    Generated,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    GeneratedID,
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

    is_system: Generated<boolean>;
    is_protected: Generated<boolean>;
    is_default: Generated<boolean>;
    is_active: Generated<boolean>;
}

export type Role = Selectable<RolesTable>;
export type NewRole = Insertable<RolesTable>;
export type RoleUpdate = Updateable<RolesTable>;