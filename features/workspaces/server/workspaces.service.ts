import "server-only";
import { settleTrials } from "@/features/parent/subscriptions/service";
import { db } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";

function memberships(userId: number) {
    return db.selectFrom("tenant_memberships as m")
        .innerJoin("tenants as t", "t.id", "m.tenant_id")
        .where("m.user_id", "=", userId)
        .where("m.status", "=", "active").where("m.deleted_at", "is", null)
        .where("t.status", "=", "active").where("t.deleted_at", "is", null)
        .where("t.slug", "!=", PARENT_TENANT_SLUG);
}

export function listWorkspaces(userId: number) {
    return memberships(userId)
        .select(["t.id", "t.name", "t.email", "t.country_code", "m.is_owner"])
        .orderBy("t.name").execute();
}

export function listApplications(userId: number) {
    return memberships(userId).innerJoin("tenant_applications as a", "a.tenant_id", "t.id")
        .where("a.deleted_at", "is", null)
        .select(["t.name as workspace", "a.id", "a.name", "a.environment", "a.application_type", "a.status"])
        .orderBy("t.name").orderBy("a.name").execute();
}

export async function workspaceSubscriptions(userId: number) {
    await settleTrials(userId);
    return memberships(userId).innerJoin("tenant_subscriptions as s", "s.tenant_id", "t.id")
        .innerJoin("plans as p", "p.id", "s.plan_id")
        .select(["t.id", "p.name", "s.status", "s.trial_ends_at", "p.slug"])
        .where("s.status", "not in", ["expired", "cancelled"])
        .orderBy("s.id", "desc").execute();
}
