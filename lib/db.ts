// lib/db.ts
import {
    Kysely,
    PostgresDialect,
    MysqlDialect,
    SqliteDialect,
    MssqlDialect,
} from 'kysely';
import { Pool as PgPool } from 'pg';
import { createPool as createMysqlPool } from 'mysql2';
import SQLite from 'better-sqlite3';
import * as Tedious from 'tedious';
import * as Tarn from 'tarn';

import type { Database } from '../db/database';
export type { Database };

const globalForDb = globalThis as unknown as {
    dbInstance: Kysely<Database> | undefined;
};

// Normalized configuration helper
function getDbConfig() {
    const provider = (
        process.env.DB_DRIVER ||
        process.env.DB_PROVIDER ||
        "postgres"
    ).trim().toLowerCase();

    return {
        provider,
        dialect: resolveDatabaseDialect(provider),

        url: process.env.DB_URL || process.env.DATABASE_URL,

        host: process.env.DB_HOST || "localhost",

        port: process.env.DB_PORT
            ? parseInt(process.env.DB_PORT, 10)
            : undefined,

        user: process.env.DB_USERNAME || process.env.DB_USER,

        password: process.env.DB_PASSWORD,

        database: process.env.DB_NAME,

        ssl: process.env.DB_SSL === "true",
    };
}

// Helper for SQL Server (supports both connection string & discrete fields)
function getMssqlConfig(cfg: ReturnType<typeof getDbConfig>): Tedious.ConnectionConfiguration {
    if (cfg.url) {
        const parts = Object.fromEntries(
            cfg.url
                .split(';')
                .filter(Boolean)
                .map((part) => {
                    const [key, ...val] = part.split('=');
                    return [key.trim().toLowerCase(), val.join('=').trim()];
                })
        );
        const [server, port] = (parts['server'] || 'localhost').split(',');
        return {
            server,
            authentication: {
                type: 'default',
                options: {
                    userName: parts['user id'] || parts['uid'] || 'sa',
                    password: parts['password'] || parts['pwd'] || '',
                },
            },
            options: {
                database: parts['database'] || 'master',
                port: port ? parseInt(port, 10) : 1433,
                encrypt: parts['encrypt'] !== 'false',
                trustServerCertificate: parts['trustservercertificate'] === 'true',
            },
        };
    }

    return {
        server: cfg.host,
        authentication: {
            type: 'default',
            options: {
                userName: cfg.user || 'sa',
                password: cfg.password || '',
            },
        },
        options: {
            database: cfg.database || 'master',
            port: cfg.port || 1433,
            encrypt: cfg.ssl,
            trustServerCertificate: !cfg.ssl,
        },
    };
}

function createDbManager(cfg: ReturnType<typeof getDbConfig>): Kysely<Database> {

    switch (cfg.provider) {
        // 1. Neon (Always uses URL)
        case 'neon':
            if (!cfg.url) throw new Error('Neon requires DB_URL or DATABASE_URL');
            return new Kysely<Database>({
                dialect: new PostgresDialect({
                    pool: new PgPool({ connectionString: cfg.url }),
                }),
            });

        // 2. Cloud Postgres (AWS RDS & Supabase - URL or Discrete Fields)
        case 'supabase':
        case 'rds':
            return new Kysely<Database>({
                dialect: new PostgresDialect({
                    pool: new PgPool(
                        cfg.url
                            ? { connectionString: cfg.url, ssl: { rejectUnauthorized: false }, max: 10 }
                            : {
                                host: cfg.host,
                                port: cfg.port || 5432,
                                user: cfg.user,
                                password: cfg.password,
                                database: cfg.database,
                                ssl: { rejectUnauthorized: false },
                                max: 10,
                            }
                    ),
                }),
            });

        // 3. MySQL (URL or Discrete Fields)
        case 'mysql':
            return new Kysely<Database>({
                dialect: new MysqlDialect({
                    pool: createMysqlPool(
                        cfg.url
                            ? { uri: cfg.url }
                            : {
                                host: cfg.host,
                                port: cfg.port || 3306,
                                user: cfg.user,
                                password: cfg.password,
                                database: cfg.database,
                                ssl: cfg.ssl ? { rejectUnauthorized: false } : undefined,
                            }
                    ),
                }),
            });

        // 4. SQLite (File path via DATABASE_URL or DB_NAME)
        case "sqlite": {
            const sqlite = new SQLite(
                cfg.url ||
                cfg.database ||
                "./local.db"
            );

            sqlite.pragma("foreign_keys = ON");

            return new Kysely<Database>({
                dialect: new SqliteDialect({
                    database: sqlite,
                }),
            });
        }

        // 5. Microsoft SQL Server / Azure SQL (URL or Discrete Fields)
        case 'mssql':
            return new Kysely<Database>({
                dialect: new MssqlDialect({
                    tarn: { ...Tarn, options: { min: 0, max: 10 } },
                    tedious: {
                        ...Tedious,
                        connectionFactory: () => new Tedious.Connection(getMssqlConfig(cfg)),
                    },
                }),
            });

        // 6. Local Postgres (Default - URL or Discrete Fields)
        case 'postgres':
            return new Kysely<Database>({
                dialect: new PostgresDialect({
                    pool: new PgPool({
                        ...(cfg.url ? { connectionString: cfg.url } : {
                            host: cfg.host,
                            port: cfg.port ?? 5432,
                            user: cfg.user,
                            password: cfg.password,
                            database: cfg.database,
                        }),
                        ...(cfg.ssl && { ssl: true }),
                    }),
                }),
            });

        default:
            throw new Error(
                `Unsupported database provider: ${cfg.provider}`
            );
    }
}

export type DatabaseDialect =
    | "postgres"
    | "mysql"
    | "sqlite"
    | "mssql";

export function resolveDatabaseDialect(
    provider: string
): DatabaseDialect {
    switch (provider.trim().toLowerCase()) {
        case "neon":
        case "supabase":
        case "rds":
        case "postgres":
            return "postgres";

        case "mysql":
            return "mysql";

        case "sqlite":
            return "sqlite";

        case "mssql":
            return "mssql";

        default:
            throw new Error(
                `Unsupported database provider: ${provider}`
            );
    }
}

const config = getDbConfig();

export const dbProvider = config.provider;

export const dbDialect: DatabaseDialect = config.dialect;

export const db =
    globalForDb.dbInstance ??
    createDbManager(config);

if (process.env.NODE_ENV !== "production") {
    globalForDb.dbInstance = db;
}
