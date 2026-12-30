import { db } from "@/lib/db";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";
import { customers } from "../shared/server";

export async function parentSummary() {
    const organization = await db.selectFrom("tenants").select(["id", "name", "email", "country_code"])
        .where("slug", "=", PARENT_TENANT_SLUG).where("status", "=", "active")
        .where("deleted_at", "is", null).executeTakeFirstOrThrow();
    const [clients, plans, subscriptions, members] = await Promise.all([
        customers().where("status", "=", "active").select(eb => eb.fn.countAll().as("count")).executeTakeFirstOrThrow(),
        db.selectFrom("plans").where("slug", "not in", ["signup-free", "signup-trial"]).where("deleted_at", "is", null).where("status", "=", "active")
            .select(eb => eb.fn.countAll().as("count")).executeTakeFirstOrThrow(),
        db.selectFrom("tenant_subscriptions").where("tenant_id", "in", customers().select("id"))
            .where("status", "=", "active").select(eb => eb.fn.countAll().as("count")).executeTakeFirstOrThrow(),
        db.selectFrom("tenant_memberships as m").innerJoin("users as u", "u.id", "m.user_id")
            .select(["u.email", "u.first_name", "u.last_name", "m.is_owner"])
            .where("m.tenant_id", "=", organization.id).where("m.status", "=", "active")
            .where("m.deleted_at", "is", null).where("u.deleted_at", "is", null)
            .where("u.status", "=", "active").orderBy("u.first_name").execute(),
    ]);
    return { organization, clients: Number(clients.count), plans: Number(plans.count),
        subscriptions: Number(subscriptions.count), members };
}
