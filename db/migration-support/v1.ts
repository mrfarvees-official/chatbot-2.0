import {
    sql,
    type ColumnDefinitionBuilder,
} from "kysely";

export type DatabaseDialect =
    | "postgres"
    | "mysql"
    | "sqlite"
    | "mssql";

/**
 * Database-specific column types and default expressions.
 */
export function schemaTypes(dialect: DatabaseDialect) {
    const unicode =
        dialect === "mssql" ? "nvarchar" : "varchar";

    return {
        id: sql.raw("integer"),

        integer: sql.raw("integer"),

        bigint: sql.raw("bigint"),

        bool: sql.raw(
            dialect === "postgres"
                ? "boolean"
                : dialect === "mssql"
                    ? "bit"
                    : "integer"
        ),

        str: (length = 191) =>
            sql.raw(`${unicode}(${length})`),

        text: sql.raw(
            dialect === "mssql"
                ? "nvarchar(max)"
                : dialect === "mysql"
                    ? "longtext"
                    : "text"
        ),

        json: sql.raw(
            dialect === "mssql"
                ? "nvarchar(max)"
                : dialect === "mysql"
                    ? "longtext"
                    : "text"
        ),

        timestamp: sql.raw(
            dialect === "postgres"
                ? "timestamptz"
                : dialect === "mysql"
                    ? "datetime(3)"
                    : dialect === "mssql"
                        ? "datetime2(3)"
                        : "text"
        ),

        decimal: sql.raw(
            dialect === "sqlite"
                ? "text"
                : "decimal(19,4)"
        ),

        uuid: sql.raw("varchar(36)"),

        now: sql.raw(
            dialect === "mssql"
                ? "SYSUTCDATETIME()"
                : dialect === "mysql"
                    ? "(UTC_TIMESTAMP(3))"
                    : dialect === "sqlite"
                        ? "(strftime('%Y-%m-%dT%H:%M:%fZ','now'))"
                        : "CURRENT_TIMESTAMP"
        ),

        uuidDefault: sql.raw(
            dialect === "postgres"
                ? "gen_random_uuid()"
                : dialect === "mysql"
                    ? "(UUID())"
                    : dialect === "mssql"
                        ? "(LOWER(CONVERT(varchar(36), NEWID())))"
                        : `(
                            lower(
                                hex(randomblob(4))
                                || '-'
                                || hex(randomblob(2))
                                || '-4'
                                || substr(hex(randomblob(2)), 2)
                                || '-'
                                || substr('89ab', 1 + (random() & 3), 1)
                                || substr(hex(randomblob(2)), 2)
                                || '-'
                                || hex(randomblob(6))
                            )
                        )`
        ),
    };
}

/**
 * Database-specific auto-generated primary key.
 */
export function identityColumn(
    column: ColumnDefinitionBuilder,
    dialect: DatabaseDialect
): ColumnDefinitionBuilder {
    switch (dialect) {
        case "postgres":
            return column
                .generatedAlwaysAsIdentity()
                .primaryKey();

        case "mssql":
            return column
                .identity()
                .primaryKey();

        case "mysql":
        case "sqlite":
            return column
                .autoIncrement()
                .primaryKey();
    }
}

/**
 * Portable boolean defaults.
 */
export function boolDefault(
    dialect: DatabaseDialect,
    value: boolean
) {
    return sql.raw(
        dialect === "postgres"
            ? value ? "true" : "false"
            : value ? "1" : "0"
    );
}

/**
 * Portable JSON defaults.
 *
 * Accepts static migration constants only.
 * Do not pass untrusted user input.
 */
export function jsonDefault(
    dialect: DatabaseDialect,
    value: unknown
) {
    const serialized = JSON.stringify(value);

    if (serialized === undefined) {
        throw new Error("Invalid JSON default value");
    }

    const literal =
        "'" + serialized.replace(/'/g, "''") + "'";

    // MySQL LONGTEXT defaults require expressions.
    return sql.raw(
        dialect === "mysql"
            ? `(${literal})`
            : literal
    );
}

/**
 * Database-specific identifier quoting.
 */
export function quoteIdentifier(
    dialect: DatabaseDialect,
    value: string
): string {
    if (!/^[a-z_][a-z0-9_]*$/.test(value)) {
        throw new Error(
            `Invalid database identifier: ${value}`
        );
    }

    switch (dialect) {
        case "mysql":
            return "`" + value + "`";

        case "mssql":
            return "[" + value + "]";

        default:
            return '"' + value + '"';
    }
}

/**
 * Portable enum validation using CHECK constraints.
 */
export function enumCheck(
    dialect: DatabaseDialect,
    column: string,
    values: readonly string[]
) {
    if (values.length === 0) {
        throw new Error(
            "Enum constraint requires at least one value"
        );
    }

    const identifier = quoteIdentifier(dialect, column);

    const allowedValues = values
        .map((value) =>
            "'" + value.replace(/'/g, "''") + "'"
        )
        .join(", ");

    return sql.raw(
        `${identifier} IN (${allowedValues})`
    );
}

/**
 * Boolean validation for engines without native
 * PostgreSQL-style boolean columns.
 */
export function booleanChecks(
    dialect: DatabaseDialect,
    column: string
) {
    if (dialect === "postgres") {
        return sql.raw("TRUE");
    }

    const identifier = quoteIdentifier(dialect, column);

    return sql.raw(
        `${identifier} IN (0, 1)`
    );
}

/**
 * Validates platform, tenant and application scopes.
 */
export function scopeCheck(
    kind: "role" | "policy"
): string {
    if (kind === "role") {
        return `
            (
                (
                    scope = 'platform'
                    AND tenant_id IS NULL
                    AND scope_id = 0
                )
                OR
                (
                    scope = 'tenant'
                    AND tenant_id IS NOT NULL
                    AND scope_id = tenant_id
                )
            )
        `;
    }

    return `
        (
            (
                scope = 'platform'
                AND tenant_id IS NULL
                AND application_id IS NULL
                AND scope_id = 0
            )
            OR
            (
                scope = 'tenant'
                AND tenant_id IS NOT NULL
                AND application_id IS NULL
                AND scope_id = tenant_id
            )
            OR
            (
                scope = 'application'
                AND tenant_id IS NOT NULL
                AND application_id IS NOT NULL
                AND scope_id = application_id
            )
        )
    `;
}

/**
 * Creates a dialect-aware CHECK expression.
 *
 * Expressions and column names must come from
 * trusted migration code, never external input.
 */
export function checkExpression(
    dialect: DatabaseDialect,
    expression: string,
    columns: readonly string[],
    referencesIdentity = false
) {
    // MySQL does not allow CHECK constraints to reference
    // an AUTO_INCREMENT column.
    if (dialect === "mysql" && referencesIdentity) {
        return sql.raw("1 = 1");
    }

    const columnNames = new Set(columns);

    const normalizedExpression = expression.replace(
        /'(?:''|[^'])*'|\b[a-z_][a-z0-9_]*\b/g,
        (token) => {
            if (columnNames.has(token)) {
                return quoteIdentifier(dialect, token);
            }

            return token;
        }
    );

    return sql.raw(normalizedExpression);
}