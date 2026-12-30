import type {
    ColumnType,
    Selectable,
    Insertable,
    Updateable,
} from "kysely";

import type {
    ID,
    UUID,
    ImmutableTimestamp,
    NullableTimestamp,
} from "../types/common";

export interface UserSessionsTable {
    id: UUID;

    user_id: ID;

    expires_at: ColumnType<
        Date | string,
        Date | string,
        Date | string
    >;

    revoked_at: NullableTimestamp;

    created_at: ImmutableTimestamp;
}

export type UserSession = Selectable<UserSessionsTable>;

export type NewUserSession = Insertable<UserSessionsTable>;

export type UserSessionUpdate = Updateable<UserSessionsTable>;