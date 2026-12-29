import path from "node:path";

import type { Kysely } from "kysely";
import { Migrator, NO_MIGRATIONS } from "kysely/migration";

import type { DatabaseDialect } from "../lib/db";
import { DynamicMigrationProvider } from "./migration-provider";

export type MigrationCommand =
    | "latest"
    | "up"
    | "down"
    | "reset"
    | "status";

export function createMigrator<DB>(
    db: Kysely<DB>,
    dialect: DatabaseDialect
): Migrator {
    return new Migrator({
        db,

        provider: new DynamicMigrationProvider(
            dialect,
            path.resolve(
                process.cwd(),
                "db",
                "migrations"
            )
        ),
    });
}

export async function runMigrations<DB>(
    db: Kysely<DB>,
    dialect: DatabaseDialect,
    command: MigrationCommand = "latest"
): Promise<void> {
    const migrator = createMigrator(db, dialect);

    if (
        command === "reset" &&
        process.env.NODE_ENV === "production"
    ) {
        throw new Error(
            "Migration reset is disabled in production."
        );
    }

    if (command === "status") {
        const migrations = await migrator.getMigrations();

        console.table(
            migrations.map((migration) => ({
                name: migration.name,
                status: migration.executedAt
                    ? "Executed"
                    : "Pending",
                executed_at:
                    migration.executedAt?.toISOString() ?? "-",
            }))
        );

        return;
    }

    const result = await (async () => {
        switch (command) {
            case "latest":
                return migrator.migrateToLatest();

            case "up":
                return migrator.migrateUp();

            case "down":
                return migrator.migrateDown();

            case "reset":
                return migrator.migrateTo(NO_MIGRATIONS);

            default:
                throw new Error(
                    `Unsupported migration command: ${command}`
                );
        }
    })();

    for (const migration of result.results ?? []) {
        console.log(
            `[${migration.status}]`,
            migration.migrationName,
            `(${migration.direction})`
        );
    }

    if (result.error) {
        throw result.error;
    }

    console.log("Migration completed successfully.");
}
