import "server-only";
import { z } from "zod";
import { db, dbDialect } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";
import { email, id, ManagementError, timestamp } from "@/features/parent/shared/server";
import { issueInvitation } from "@/features/parent/invites/service";
import { managedWorkspaces } from "./service";

const enabled = dbDialect === "sqlite" ? 1 : true;

export async function workspaceUsers(tenant: number, actor: number) {
    const workspace = (await managedWorkspaces(actor)).find(row => row.id === tenant);
    if (!workspace) throw new ManagementError("Workspace access denied.");
    const members = await db.selectFrom("tenant_memberships as m")
        .innerJoin("users as u", "u.id", "m.user_id")
        .select(["m.id", "m.user_id", "m.is_owner", "m.status", "u.first_name", "u.last_name", "u.email"])
        .where("m.tenant_id", "=", tenant).where("m.deleted_at", "is", null).where("u.deleted_at", "is", null)
        .orderBy("u.first_name").execute();
    const assignments = await db.selectFrom("tenant_membership_roles as a")
        .innerJoin("roles as r", "r.id", "a.role_id")
        .select(["a.membership_id", "r.name", "r.slug", "r.is_system"])
        .where("r.tenant_id", "=", tenant).where("a.tenant_id", "=", tenant)
        .where("a.is_active", "=", enabled).where("a.revoked_at", "is", null)
        .where(eb => eb.or([eb("a.expires_at", "is", null), eb("a.expires_at", ">", timestamp())]))
        .where("r.is_active", "=", enabled).where("r.deleted_at", "is", null).execute();
    const byMember = new Map<number, typeof assignments>();
    for (const role of assignments) {
        const roles = byMember.get(role.membership_id) ?? [];
        roles.push(role);
        byMember.set(role.membership_id, roles);
    }
    return members.map(member => {
        const roles = byMember.get(member.id) ?? [];
        const admin = roles.some(role => role.is_system && role.slug === "tenant-admin");
        const editable = !member.is_owner && member.user_id !== actor &&
            (workspace.is_owner || (workspace.slug !== PARENT_TENANT_SLUG && !admin));
        return { ...member, editable, roles: roles.map(role => role.name).join(", ") };
    });
}

const change = z.discriminatedUnion("operation", [
    z.object({ operation: z.literal("inviteUser"), tenant: id, email, role: id }),
    z.object({ operation: z.literal("membership"), tenant: id, id, status: z.enum(["active", "suspended"]) }),
]);

export async function manageUser(data: Record<string, unknown>, actor: number) {
    const input = change.parse(data);
    return db.transaction().execute(async trx => {
        const lock = await trx.updateTable("tenants").set({ updated_at: timestamp() })
            .where("id", "=", input.tenant).where("status", "=", "active").where("deleted_at", "is", null)
            .executeTakeFirst();
        if (!Number(lock.numUpdatedRows)) throw new ManagementError("Workspace unavailable.");
        const workspace = (await managedWorkspaces(actor, trx)).find(row => row.id === input.tenant);
        if (!workspace || (workspace.slug === PARENT_TENANT_SLUG && !workspace.is_owner)) {
            throw new ManagementError("Workspace access denied.");
        }
        if (input.operation === "inviteUser") {
            const role = await trx.selectFrom("roles").select("id")
                .where("id", "=", input.role).where("tenant_id", "=", input.tenant)
                .where("scope", "=", "tenant").where("deleted_at", "is", null).where("is_active", "=", enabled)
                .where("slug", "!=", "tenant-owner").executeTakeFirst();
            if (!role) throw new ManagementError("Choose an active role in this workspace.");
            return issueInvitation(trx, input.tenant, role.id, input.email, actor);
        }
        const now = timestamp();
        let update = trx.updateTable("tenant_memberships")
            .set({ status: input.status, suspended_at: input.status === "suspended" ? now : null, updated_at: now })
            .where("id", "=", input.id).where("tenant_id", "=", input.tenant)
            .where("user_id", "!=", actor).where("is_owner", "=", dbDialect === "sqlite" ? 0 : false)
            .where("deleted_at", "is", null).where("status", "in", ["active", "suspended"]);
        if (!workspace.is_owner) {
            update = update.where("id", "not in", trx.selectFrom("tenant_membership_roles as a")
                .innerJoin("roles as r", "r.id", "a.role_id").select("a.membership_id")
                .where("r.tenant_id", "=", input.tenant).where("r.slug", "=", "tenant-admin")
                .where("a.revoked_at", "is", null).where("a.is_active", "=", enabled));
        }
        const result = await update.executeTakeFirst();
        if (!Number(result.numUpdatedRows)) throw new ManagementError("This membership is protected or unavailable.");
    });
}
