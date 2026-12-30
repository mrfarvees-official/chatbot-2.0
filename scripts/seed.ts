import { seedAllRoles } from "../features/roles/seed";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db, dbDialect } from "../lib/db";
import { signupSchema } from "../features/auth/schema";
import { createWorkspaceOwner } from "../features/auth/server/create-workspace-owner";
import { hashPassword } from "../features/auth/server/password";

import { PARENT_TENANT_SLUG as slug } from "../lib/tenant";

const seedSchema = signupSchema.safeExtend({
    password: z.string().refine(value => value.trim().length > 0),
    passwordConfirmation: z.string(),
});

async function seed() {
    if (process.argv[2] === "--roles") {
        await seedAllRoles();
        console.log("Seeded workspace roles.");
        return;
    }
    const [email, countryCode, tenantName = "Parent Organization"] = process.argv.slice(2);
    const password = process.env.SEED_PASSWORD ?? randomBytes(24).toString("base64url");
    const result = seedSchema.safeParse({
        email, countryCode, tenantName, firstName: "Admin", lastName: "",
        tenantEmail: "", website: "", password, passwordConfirmation: password,
    });
    if (!result.success) {
        throw new Error("Usage: npm run db:seed -- owner@example.com LK \"Parent Organization\". Use a valid email, country code and a nonblank password.");
    }
    const input = result.data;
    const parent = await db.selectFrom("tenants")
        .select("id").where("slug", "=", slug).executeTakeFirst();

    if (parent) {
        const owner = await db.selectFrom("tenant_memberships as m")
            .innerJoin("users as u", "u.id", "m.user_id")
            .select("u.email")
            .where("m.tenant_id", "=", parent.id)
            .where("m.is_owner", "=", dbDialect === "sqlite" ? 1 : true)
            .where("m.deleted_at", "is", null)
            .execute();
        if (owner.length !== 1 || owner[0].email !== input.email) {
            throw new Error("The parent organization already exists with a different ownership setup.");
        }
        await seedAllRoles();
        console.log("Existing parent verified and workspace roles seeded.");
        return;
    }

    if (!process.env.SEED_PASSWORD && !process.stdout.isTTY) {
        throw new Error("Set SEED_PASSWORD when running outside an interactive terminal.");
    }
    const hash = await hashPassword(input.password);
    const now = dbDialect === "sqlite" ? new Date().toISOString() : new Date();
    await db.transaction().execute(async trx => {
        const existing = await trx.selectFrom("users").select("id")
            .where("email", "=", input.email).executeTakeFirst();
        if (existing) throw new Error("This email already belongs to an account. Choose an unused email.");
        await createWorkspaceOwner(trx, input, hash, slug, now, false);
    });
    await seedAllRoles();
    console.log("Created parent organization. Owner:", input.email);
    if (!process.env.SEED_PASSWORD) console.log("Save this generated password now:", password);
}

seed().catch(error => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
}).finally(() => db.destroy());
