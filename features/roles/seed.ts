import { randomUUID } from "node:crypto";
import type { Transaction } from "kysely";
import type { Database } from "@/db/database";
import { db, dbDialect } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";

const enabled = dbDialect === "sqlite" ? 1 : true;
const disabled = dbDialect === "sqlite" ? 0 : false;

export async function seedWorkspaceRoles(trx: Transaction<Database>, tenant: number, slug: string) {
    const parent = slug === PARENT_TENANT_SLUG;
    const defaults = [
        { slug: parent ? "parent-admin" : "tenant-admin", name: parent ? "Parent Admin" : "Tenant Admin" },
        { slug: "member", name: "Member" },
    ];
    if (!parent) defaults.push({ slug: "tenant-owner", name: "Tenant Owner" });
    const existing = await trx.selectFrom("roles").select(["slug", "name", "is_system"])
        .where("tenant_id", "=", tenant).where("scope", "=", "tenant").execute();
    for (const role of defaults) {
        const current = existing.find(row => row.slug === role.slug);
        if (current?.is_system) continue;
        const legacyMember = role.slug === "member" && current?.name === "Member";
        if (current && !legacyMember) {
            // Preserve custom roles created with the old fixed member slug.
            await trx.updateTable("roles").set({ slug: "custom-" + randomUUID() })
                .where("tenant_id", "=", tenant).where("slug", "=", role.slug).execute();
        }
        const flags = {
            is_system: enabled, is_protected: enabled,
            is_default: role.slug === "member" ? enabled : disabled,
        } as const;
        if (legacyMember) {
            await trx.updateTable("roles").set(flags).where("tenant_id", "=", tenant)
                .where("slug", "=", role.slug).execute();
        } else {
            await trx.insertInto("roles").values({
                tenant_id: tenant, scope_id: tenant, scope: "tenant", ...role, ...flags,
            }).execute();
        }
    }
    const ownerRole = await trx.selectFrom("roles").select("id").where("tenant_id", "=", tenant)
        .where("slug", "=", parent ? "parent-admin" : "tenant-owner").executeTakeFirstOrThrow();
    const owners = await trx.selectFrom("tenant_memberships as m")
        .leftJoin("tenant_membership_roles as a", join => join.onRef("a.membership_id", "=", "m.id")
            .on("a.role_id", "=", ownerRole.id))
        .select("m.id").where("m.tenant_id", "=", tenant).where("m.is_owner", "=", enabled)
        .where("m.deleted_at", "is", null).where("a.id", "is", null).execute();
    for (const owner of owners) {
        await trx.insertInto("tenant_membership_roles").values({
            tenant_id: tenant, membership_id: owner.id, role_id: ownerRole.id,
            assigned_at: dbDialect === "sqlite" ? new Date().toISOString() : new Date(),
        }).execute();
    }
}

export async function seedAllRoles() {
    const tenants = await db.selectFrom("tenants").select(["id", "slug"]).where("deleted_at", "is", null).execute();
    for (const tenant of tenants) {
        await db.transaction().execute(trx => seedWorkspaceRoles(trx, tenant.id, tenant.slug));
    }
}
