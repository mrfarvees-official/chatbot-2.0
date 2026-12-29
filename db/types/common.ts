import type { ColumnType, Generated } from "kysely";

export type ID = number;

export type GeneratedID = Generated<ID>;

export type UUID = string;

export type GeneratedUUID = Generated<UUID>;

export type Timestamp = ColumnType<
    Date,
    Date | string,
    Date | string
>;

export type GeneratedTimestamp = ColumnType<
    Date | string,
    Date | string | undefined,
    Date | string
>;

export type NullableTimestamp = ColumnType<
    Date | string | null,
    Date | string | null | undefined,
    Date | string | null
>;

export type ImmutableTimestamp = ColumnType<
    Date | string,
    Date | string | undefined,
    never
>;

export type JsonPrimitive =
    | string
    | number
    | boolean
    | null;

export type JsonValue =
    | JsonPrimitive
    | JsonObject
    | JsonValue[];

export interface JsonObject {
    [key: string]: JsonValue;
}

export type JsonColumn<T> = ColumnType<
    T,
    string,
    string
>;

export type GeneratedJsonColumn<T> = ColumnType<
    T,
    string | undefined,
    string
>;

export type NullableJsonColumn<T> = ColumnType<
    T | null,
    string | null | undefined,
    string | null
>;

// PostgreSQL NUMERIC values are normally returned
// as strings by the pg driver.
export type Decimal = ColumnType<
    string,
    string | number,
    string | number
>;

export type GeneratedDecimal = ColumnType<
    string,
    string | number | undefined,
    string | number
>;

// PostgreSQL BIGINT values are normally returned
// as strings by the pg driver.
export type BigInteger = ColumnType<
    string,
    string | bigint,
    string | bigint
>;

export type GeneratedBigInteger = ColumnType<
    string,
    string | bigint | undefined,
    string | bigint
>;

export type NullableBigInteger = ColumnType<
    string | null,
    string | bigint | null | undefined,
    string | bigint | null
>;

export type GeneratedBoolean = ColumnType<
    boolean | 0 | 1,
    boolean | 0 | 1 | undefined,
    boolean | 0 | 1
>;

export type CurrencyCode = string;

export type CountryCode = string;

export type LocaleCode = string;

export type TimeZone = string;

export interface TimestampColumns {
    created_at: ImmutableTimestamp;
    updated_at: GeneratedTimestamp;
}

export interface SoftDeleteColumns {
    deleted_at: NullableTimestamp;
}

export interface AuditableColumns
    extends TimestampColumns,
        SoftDeleteColumns {}