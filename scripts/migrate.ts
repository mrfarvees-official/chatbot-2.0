import { db, dbDialect, dbProvider } from "../lib/db";
import { runMigrations } from "../db/migrate";

async function main() {
    try {
        const command = process.argv[2] || "latest";

        if (
            command !== "latest" &&
            command !== "status" &&
            command !== "up" &&
            command !== "down" &&
            command !== "reset"
        ) {
            throw new Error(
                `Invalid migration command: ${command}`
            );
        }

        if (
            command === "reset" &&
            process.env.NODE_ENV === "production"
        ) {
            throw new Error(
                "Database reset is disabled in production"
            );
        }

        console.log(`Database provider: ${dbProvider}`);
        console.log(`Database dialect: ${dbDialect}`);

        await runMigrations(
            db,
            dbDialect,
            command
        );

        console.log("Migration completed successfully.");
    } finally {
        await db.destroy();
    }
}

main().catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
});
