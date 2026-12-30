import "server-only";
import { randomUUID } from "node:crypto";
import { sql } from "kysely";
import { z } from "zod";
import { db, dbDialect } from "@/lib/db";
import { id, name, ManagementError, timestamp } from "@/features/parent/shared/server";

const enabled = dbDialect === "sqlite" ? 1 : true;
const disabled = dbDialect === "sqlite" ? 0 : false;

export function managedWorkspaces(user: number, connection: typeof db = db) {
    return connection.selectFrom("tenant_memberships as m")
        .innerJoin("tenants as t", "t.id", "m.tenant_id")
        .where("m.user_id", "=", user).where("m.status", "=", "active").where("m.deleted_at", "is", null)
        .where("t.status", "=", "active").where("t.deleted_at", "is", null)
        .where(eb => eb.or([
            eb("m.is_owner", "=", enabled),
            eb.exists(eb.selectFrom("tenant_membership_roles as a")
                .innerJoin("roles as r", "r.id", "a.role_id")
                .select("a.id").whereRef("a.membership_id", "=", "m.id")
                .whereRef("r.tenant_id", "=", "t.id").where("r.scope", "=", "tenant")
                .where("a.is_active", "=", enabled).where("a.revoked_at", "is", null)
                .where(q => q.or([q("a.expires_at", "is", null), q("a.expires_at", ">", timestamp())]))
                .where("r.is_system", "=", enabled).where("r.is_active", "=", enabled)
                .where("r.deleted_at", "is", null).where("r.slug", "in", ["parent-admin", "tenant-admin"])),
        ]))
        .select(["t.id", "t.name", "t.email", "t.slug", "m.is_owner"]).orderBy("t.name").execute();
}

export function workspaceRoles(tenant: number) {
    return db.selectFrom("roles").select(["id", "name", "slug", "description", "is_protected", "is_active"])
        .where("tenant_id", "=", tenant).where("scope", "=", "tenant").where("deleted_at", "is", null)
        .orderBy("name").execute();
}

const role = z.object({
    tenant: id, id: id.optional(), name,
    description: z.string().trim().max(500).optional(),
    status: z.enum(["active", "inactive"]),
});

export async function saveRole(data: Record<string, unknown>, user: number) {
    const input = role.parse(data);
    await db.transaction().execute(async trx => {
        const lock = await trx.updateTable("tenants").set({ updated_at: timestamp() })
            .where("id", "=", input.tenant).where("status", "=", "active").where("deleted_at", "is", null)
            .executeTakeFirst();
        if (!Number(lock.numUpdatedRows)) throw new ManagementError("Workspace unavailable.");
        const allowed = await managedWorkspaces(user, trx);
        if (!allowed.some(row => row.id === input.tenant)) throw new ManagementError("Workspace access denied.");
        let duplicate = trx.selectFrom("roles").select("id").where("tenant_id", "=", input.tenant)
            .where("deleted_at", "is", null).where(sql<string>`lower(name)`, "=", input.name.toLowerCase());
        if (input.id) duplicate = duplicate.where("id", "!=", input.id);
        if (await duplicate.executeTakeFirst()) throw new ManagementError("This role name is already in use.");
        const values = {
            name: input.name, description: input.description || null,
            is_active: input.status === "active" ? enabled : disabled,
        } as const;
        if (input.id) {
            const result = await trx.updateTable("roles").set({ ...values, updated_at: timestamp() })
                .where("tenant_id", "=", input.tenant).where("id", "=", input.id)
                .where("scope", "=", "tenant").where("deleted_at", "is", null)
                .where("is_protected", "=", disabled).where("is_system", "=", disabled).executeTakeFirst();
            if (!Number(result.numUpdatedRows)) throw new ManagementError("This role is protected or unavailable.");
        } else {
            await trx.insertInto("roles").values({
                ...values, tenant_id: input.tenant, scope_id: input.tenant, scope: "tenant", slug: "custom-" + randomUUID(),
            }).execute();
        }
    });
}
