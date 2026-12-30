import { createHash, randomBytes } from "node:crypto";
import { sql } from "kysely";
import { z } from "zod";
import { db, dbDialect } from "@/lib/db";
import { id, lockCustomer, ManagementError, timestamp, type Tx } from "../shared/server";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function listInvites() {
    const rows = await db.selectFrom("tenant_invitations as i")
        .innerJoin("tenants as t", "t.id", "i.tenant_id")
        .innerJoin("roles as r", "r.id", "i.role_id")
        .where("t.deleted_at", "is", null).where("t.slug", "!=", PARENT_TENANT_SLUG)
        .select(["i.id", "i.email", "t.name as customer", "r.name as role", "i.status", "i.expires_at"])
        .orderBy("i.id", "desc").execute();
    const now = Date.now();
    return rows.map(row => ({
        ...row,
        status: row.status === "pending" && new Date(row.expires_at).getTime() <= now ? "expired" : row.status,
    }));
}

export function listInviteRoles(tenant?: number) {
    let query = db.selectFrom("roles as r").innerJoin("tenants as t", "t.id", "r.tenant_id")
        .where("r.scope", "=", "tenant").where("r.deleted_at", "is", null)
        .where("r.is_active", "=", sql<boolean>`${dbDialect === "sqlite" ? 1 : true}`)
        .where("t.status", "=", "active").where("t.deleted_at", "is", null)
        .where("t.slug", "!=", PARENT_TENANT_SLUG)
        .where(eb => eb.or([
            eb("r.slug", "!=", "tenant-owner"),
            eb.and([eb("r.is_system", "=", dbDialect === "sqlite" ? 1 : true),
                eb.not(eb.exists(eb.selectFrom("tenant_memberships as m").select("m.id")
                    .whereRef("m.tenant_id", "=", "t.id").where("m.deleted_at", "is", null)
                    .where("m.is_owner", "=", dbDialect === "sqlite" ? 1 : true)))]),
        ]));
    if (tenant) query = query.where("t.id", "=", tenant);
    return query
        .select(["r.id", "r.name", "t.name as customer", "t.email", "t.id as tenant"])
        .orderBy("t.name").orderBy("r.name").execute();
}

export async function invite(data: Record<string, unknown>, actor: number) {
    const input = z.object({ tenant: id, role: id }).parse(data);
    return db.transaction().execute(async trx => {
        await lockCustomer(trx, input.tenant);
        const customer = await trx.selectFrom("tenants").select("email").where("id", "=", input.tenant)
            .executeTakeFirstOrThrow();
        const role = await trx.selectFrom("roles").select(["id", "slug", "is_system"])
            .where("id", "=", input.role).where("tenant_id", "=", input.tenant)
            .where("scope", "=", "tenant").where("deleted_at", "is", null)
            .where("is_active", "=", dbDialect === "sqlite" ? 1 : true).executeTakeFirst();
        if (!role) throw new ManagementError("Select an active customer role.");
        if (role.slug === "tenant-owner") {
            if (!role.is_system) throw new ManagementError("Invalid owner role.");
            await checkOwner(trx, input.tenant);
            await revokeOwnerInvite(trx, input.tenant, actor);
        }
        return issueInvitation(trx, input.tenant, role.id, customer.email, actor);
    });
}

async function checkOwner(trx: Tx, tenant: number) {
    const owner = await trx.selectFrom("tenant_memberships").select("id")
        .where("tenant_id", "=", tenant).where("is_owner", "=", dbDialect === "sqlite" ? 1 : true)
        .where("deleted_at", "is", null).executeTakeFirst();
    if (owner) throw new ManagementError("This workspace already has an owner.");
}

export async function revokeOwnerInvite(trx: Tx, tenant: number, actor: number) {
    const now = timestamp();
    await trx.updateTable("tenant_invitations")
        .set({ status: "revoked", revoked_by: actor, revoked_at: now, updated_at: now })
        .where("tenant_id", "=", tenant).where("status", "=", "pending")
        .where("role_id", "in", trx.selectFrom("roles").select("id")
            .where("tenant_id", "=", tenant).where("slug", "=", "tenant-owner")).execute();
}

export async function issueInvitation(trx: Tx, tenant: number, role: number, address: string, actor: number) {
    const token = randomBytes(32).toString("hex");
    const now = timestamp();
    const member = await trx.selectFrom("tenant_memberships as m").innerJoin("users as u", "u.id", "m.user_id")
        .select("m.id").where("m.tenant_id", "=", tenant).where("u.email", "=", address).executeTakeFirst();
    if (member) throw new ManagementError("This account already has a membership record.");
    const pending = trx.updateTable("tenant_invitations").where("tenant_id", "=", tenant)
        .where("email", "=", address).where("status", "=", "pending");
    await pending.set({ status: "expired", updated_at: now }).where("expires_at", "<=", sql<Date>`${now}`).execute();
    await pending.set({ status: "revoked", revoked_by: actor, revoked_at: now, updated_at: now }).execute();
    await trx.insertInto("tenant_invitations").values({
        tenant_id: tenant, role_id: role, email: address, invited_by: actor,
        token_hash: digest(token), expires_at: timestamp(new Date(Date.now() + 7 * 86400000)),
    }).execute();
    return token;
}

export async function revokeInvite(data: Record<string, unknown>, actor: number) {
    const now = timestamp();
    const result = await db.updateTable("tenant_invitations")
        .set({ status: "revoked", revoked_at: now, revoked_by: actor, updated_at: now })
        .where("tenant_id", "in", db.selectFrom("tenants").select("id").where("slug", "!=", PARENT_TENANT_SLUG))
        .where("id", "=", id.parse(data.id)).where("status", "=", "pending")
        .where("expires_at", ">", sql<Date>`${now}`).executeTakeFirst();
    if (!Number(result.numUpdatedRows)) throw new ManagementError("Invitation is no longer pending.");
}

export async function acceptInvite(token: string, user: { id: number; email: string }) {
    const hash = digest(z.string().regex(/^[a-f0-9]{64}$/).parse(token));
    await db.transaction().execute(async trx => {
        const invitation = await trx.selectFrom("tenant_invitations as i")
            .innerJoin("roles as r", "r.id", "i.role_id")
            .select(["i.id", "i.tenant_id", "i.role_id", "i.invited_by", "r.slug", "r.is_system"])
            .where("i.email", "=", user.email).where("i.token_hash", "=", hash)
            .where("i.status", "=", "pending").where("r.deleted_at", "is", null)
            .where("r.is_active", "=", sql<boolean>`${dbDialect === "sqlite" ? 1 : true}`).where("r.scope", "=", "tenant")
            .whereRef("r.tenant_id", "=", "i.tenant_id").executeTakeFirstOrThrow();
        const tenant = invitation.tenant_id;
        const workspace = await trx.updateTable("tenants").set({ updated_at: timestamp() })
            .where("id", "=", tenant).where("status", "=", "active").where("deleted_at", "is", null)
            .executeTakeFirst();
        if (!Number(workspace.numUpdatedRows)) throw new ManagementError("Workspace unavailable.");
        const owner = invitation.slug === "tenant-owner" && Boolean(invitation.is_system);
        if (owner) {
            await checkOwner(trx, tenant);
            const current = await trx.selectFrom("tenants").select("email")
                .where("id", "=", tenant).executeTakeFirstOrThrow();
            if (current.email !== user.email) throw new ManagementError("The owner email has changed.");
        }
        const now = timestamp();
        const claim = await trx.updateTable("tenant_invitations")
            .set({ status: "accepted", accepted_at: now, accepted_by: user.id, updated_at: now })
            .where("id", "=", invitation.id).where("status", "=", "pending")
            .where("expires_at", ">", sql<Date>`${now}`).executeTakeFirst();
        if (!Number(claim.numUpdatedRows)) throw new ManagementError("Invitation unavailable.");
        await trx.insertInto("tenant_memberships").values({
            tenant_id: tenant, user_id: user.id, is_owner: dbDialect === "sqlite" ? (owner ? 1 : 0) : owner,
            status: "active", invited_by: invitation.invited_by, joined_at: now,
        }).execute();
        const member = await trx.selectFrom("tenant_memberships").select("id")
            .where("tenant_id", "=", tenant).where("user_id", "=", user.id).executeTakeFirstOrThrow();
        const assignment = {
            tenant_id: tenant, membership_id: member.id, role_id: invitation.role_id,
            assigned_by: invitation.invited_by, assigned_at: now,
        };
        await trx.insertInto("tenant_membership_roles").values(assignment).execute();
    });
}
