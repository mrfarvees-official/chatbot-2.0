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
    LocaleCode,
    TimeZone,
    GeneratedBoolean,
} from "../types/common";

import type { UserStatus } from "../types/enums";

export interface UsersTable extends AuditableColumns {
    id: GeneratedID;

    email: string;
    username: string | null;

    first_name: string;
    last_name: string | null;

    password_hash: string | null;

    telephone: string | null;
    avatar_url: string | null;

    email_verified_at: NullableTimestamp;
    telephone_verified_at: NullableTimestamp;

    locale: LocaleCode | null;
    time_zone: TimeZone | null;

    mfa_enabled: GeneratedBoolean;

    failed_login_attempts: Generated<number>;
    locked_until: NullableTimestamp;

    last_login_at: NullableTimestamp;
    last_active_at: NullableTimestamp;
    password_changed_at: NullableTimestamp;

    status: Generated<UserStatus>;
}

export type User = Selectable<UsersTable>;
export type NewUser = Insertable<UsersTable>;
export type UserUpdate = Updateable<UsersTable>;