import { createHash, randomBytes } from "node:crypto";
import { sql } from "kysely";
import { z } from "zod";
import { db, dbDialect } from "@/lib/db";
import { email, id, lockCustomer, ManagementError, timestamp } from "../shared/server";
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

export function listInviteRoles() {
    return db.selectFrom("roles as r").innerJoin("tenants as t", "t.id", "r.tenant_id")
        .where("r.scope", "=", "tenant").where("r.deleted_at", "is", null)
        .where("r.is_active", "=", sql<boolean>`${dbDialect === "sqlite" ? 1 : true}`)
        .where("t.status", "=", "active").where("t.deleted_at", "is", null)
        .where("t.slug", "!=", PARENT_TENANT_SLUG)
        .select(["r.id", "r.name", "t.name as customer", "t.email", "t.id as tenant"])
        .orderBy("t.name").execute();
}

export async function invite(data: Record<string, unknown>, actor: number) {
    const input = z.object({ role: id, email }).parse(data);
    const choice = (await listInviteRoles()).find(role => role.id === input.role);
    if (!choice) throw new ManagementError("Select an active customer role.");
    const token = randomBytes(32).toString("hex");
    const now = timestamp();
    await db.transaction().execute(async trx => {
        await lockCustomer(trx, choice.tenant);
        const member = await trx.selectFrom("tenant_memberships as m").innerJoin("users as u", "u.id", "m.user_id")
            .select("m.id").where("m.tenant_id", "=", choice.tenant).where("u.email", "=", input.email).executeTakeFirst();
        if (member) throw new ManagementError("This account already has a membership record.");
        const pending = trx.updateTable("tenant_invitations").where("tenant_id", "=", choice.tenant)
            .where("email", "=", input.email).where("status", "=", "pending");
        await pending.set({ status: "expired", updated_at: now }).where("expires_at", "<=", sql<Date>`${now}`).execute();
        await pending.set({ status: "revoked", revoked_by: actor, revoked_at: now, updated_at: now }).execute();
        await trx.insertInto("tenant_invitations").values({
            tenant_id: choice.tenant, role_id: choice.id, email: input.email, invited_by: actor,
            token_hash: digest(token), expires_at: timestamp(new Date(Date.now() + 7 * 86400000)),
        }).execute();
    });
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
            .select(["i.id", "i.tenant_id", "i.role_id", "i.invited_by"])
            .where("i.email", "=", user.email).where("i.token_hash", "=", hash)
            .where("i.status", "=", "pending").where("r.deleted_at", "is", null)
            .where("r.is_active", "=", sql<boolean>`${dbDialect === "sqlite" ? 1 : true}`).where("r.scope", "=", "tenant")
            .whereRef("r.tenant_id", "=", "i.tenant_id").executeTakeFirstOrThrow();
        const tenant = invitation.tenant_id;
        await lockCustomer(trx, tenant);
        const now = timestamp();
        const claim = await trx.updateTable("tenant_invitations")
            .set({ status: "accepted", accepted_at: now, accepted_by: user.id, updated_at: now })
            .where("id", "=", invitation.id).where("status", "=", "pending")
            .where("expires_at", ">", sql<Date>`${now}`).executeTakeFirst();
        if (!Number(claim.numUpdatedRows)) throw new ManagementError("Invitation unavailable.");
        await trx.insertInto("tenant_memberships").values({
            tenant_id: tenant, user_id: user.id, status: "active", invited_by: invitation.invited_by, joined_at: now,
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
