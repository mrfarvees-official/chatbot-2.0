import { readdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

import type {
    Migration,
    MigrationProvider,
} from "kysely/migration";

import type { DatabaseDialect } from "../lib/db";

type MigrationFactory = (
    dialect: DatabaseDialect
) => Migration;

export class DynamicMigrationProvider
    implements MigrationProvider {

    constructor(
        private readonly dialect: DatabaseDialect,
        private readonly migrationFolder: string
    ) {}

    async getMigrations(): Promise<Record<string, Migration>> {
        const migrations: Record<string, Migration> =
            Object.create(null);

        const files = await readdir(
            this.migrationFolder,
            { withFileTypes: true }
        );

        for (const file of files) {
            if (!file.isFile()) continue;

            if (!/\.(ts|js|mts|mjs|cts|cjs)$/.test(file.name)) {
                continue;
            }

            // Ignore TypeScript declaration files.
            if (/\.d\.(ts|mts|cts)$/.test(file.name)) {
                continue;
            }

            const migrationName = path.parse(file.name).name;

            if (migrationName in migrations) {
                throw new Error(
                    `Duplicate migration: ${migrationName}`
                );
            }

            const filePath = path.join(
                this.migrationFolder,
                file.name
            );

            const module = await import(
                pathToFileURL(filePath).href
            );

            const factory =
                module.migration ??
                module.default?.migration;

            if (typeof factory !== "function") {
                throw new Error(
                    `Invalid migration export: ${file.name}`
                );
            }

            const migration = (
                factory as MigrationFactory
            )(this.dialect);

            if (
                !migration ||
                typeof migration.up !== "function" ||
                typeof migration.down !== "function"
            ) {
                throw new Error(
                    `Invalid migration implementation: ${file.name}`
                );
            }

            migrations[migrationName] = migration;
        }

        return migrations;
    }
}