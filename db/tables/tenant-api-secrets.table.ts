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
    ImmutableTimestamp,
    NullableTimestamp,
} from "../types/common";

import type {
    HmacAlgorithm,
    ApiSecretStatus,
} from "../types/enums";

export interface TenantApiSecretsTable {
    id: GeneratedID;

    api_client_id: ID;

    key_id: GeneratedUUID;

    secret_prefix: string;

    // HMAC requires access to the original secret.
    encrypted_secret: string | null;

    // Ordinary API keys can be stored as hashes.
    secret_hash: string | null;

    encryption_key_version: number | null;

    algorithm: HmacAlgorithm | null;

    version: Generated<number>;

    status: Generated<ApiSecretStatus>;

    expires_at: NullableTimestamp;
    last_used_at: NullableTimestamp;

    revoked_at: NullableTimestamp;
    revoked_by: ID | null;

    created_by: ID | null;

    created_at: ImmutableTimestamp;
}

export type TenantApiSecret =
    Selectable<TenantApiSecretsTable>;

export type NewTenantApiSecret =
    Insertable<TenantApiSecretsTable>;

export type TenantApiSecretUpdate =
    Updateable<TenantApiSecretsTable>;

// Safe type for returning credentials to the UI.
export type PublicTenantApiSecret = Omit<
    TenantApiSecret,
    "encrypted_secret" | "secret_hash"
>;