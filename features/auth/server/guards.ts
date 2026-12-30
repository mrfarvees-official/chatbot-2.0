import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { db } from "@/lib/db";
import type { ID } from "@/db/types/common";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";
import { getSession } from "./session";

async function getActiveMembership(tenantId?: ID) {
    const session = await getSession();
    if (!session) return;

    const query = db.selectFrom("tenant_memberships as membership")
        .innerJoin("tenants as tenant", "tenant.id", "membership.tenant_id")
        .select("membership.is_owner")
        .where("tenant.status", "=", "active")
        .where("tenant.deleted_at", "is", null)
        .where("membership.user_id", "=", session.user.id)
        .where("membership.status", "=", "active")
        .where("membership.deleted_at", "is", null);

    return (tenantId === undefined
        ? query.where("tenant.slug", "=", PARENT_TENANT_SLUG)
        : query.where("tenant.id", "=", tenantId)
    ).executeTakeFirst();
}

/** Check active parent organization membership regardless of role. */
export const isParent = cache(async function isParent(): Promise<boolean> {
    return Boolean(await getActiveMembership());
});

export async function requireParent() {
    const session = await requireAuth();
    if (!(await isParent())) {
        redirect("/admin/dashboard");
    }
    return session;
}

/** Defaults to the parent organization when no workspace is specified. */
export async function isOwner(tenantId?: ID): Promise<boolean> {
    const membership = await getActiveMembership(tenantId);
    return membership?.is_owner === true || membership?.is_owner === 1;
}

export async function requireAuth() {
    const session = await getSession();

    if (!session) {
        redirect("/login");
    }

    return session;
}

export async function requireGuest() {
    const session = await getSession();

    if (session) {
        redirect("/admin/dashboard");
    }
}
