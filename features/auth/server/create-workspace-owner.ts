import { claimSignup, startPlan } from "@/features/parent/invites/signup";
import { seedWorkspaceRoles } from "@/features/roles/seed";
import type { Transaction } from "kysely";
import type { Database } from "@/db/database";
import { dbDialect } from "@/lib/db";
import type { SignupInput } from "../schema";

export async function createWorkspaceOwner(
    trx: Transaction<Database>,
    input: SignupInput,
    passwordHash: string,
    slug: string,
    now: Date | string,
    signedIn: boolean,
    onboarding?: { plan: "free" | "trial"; token: string },
) {
    await trx
        .insertInto("users")
        .values({
            email: input.email,

            username: null,

            first_name: input.firstName,

            last_name: input.lastName,

            password_hash: passwordHash,

            telephone: null,

            avatar_url: null,

            locale: null,

            time_zone: null,

            status: "active",

            email_verified_at: null,

            telephone_verified_at: null,

            password_changed_at: now,

            last_login_at: signedIn ? now : null,

            last_active_at: signedIn ? now : null,
        })
        .execute();

    const user = await trx
        .selectFrom("users")
        .select("id")
        .where("email", "=", input.email)
        .executeTakeFirstOrThrow();

    await trx.insertInto("tenants").values({
        slug,
        name: input.tenantName,
        email: input.tenantEmail ?? input.email,
        country_code: input.countryCode,
        website: input.website,
        status: "active",
    }).execute();

    const tenant = await trx.selectFrom("tenants")
        .select("id")
        .where("slug", "=", slug)
        .executeTakeFirstOrThrow();

    await trx.insertInto("tenant_memberships").values({
        tenant_id: tenant.id,
        user_id: user.id,
        is_owner: dbDialect === "sqlite" ? 1 : true,
        status: "active",
        joined_at: now,
        last_active_at: signedIn ? now : null,
    }).execute();

    await seedWorkspaceRoles(trx, tenant.id, slug);
    if (onboarding) {
        if (onboarding.token) await claimSignup(trx, onboarding.token, input.email, tenant.id);
        await startPlan(trx, tenant.id, onboarding.plan);
    }
    return user.id;
}
