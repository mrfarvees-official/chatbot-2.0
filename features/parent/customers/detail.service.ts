import { db } from "@/lib/db";
import { z } from "zod";
import { currency, customers, id, lockCustomer, name, timestamp } from "../shared/server";

export async function customerDetails(tenantId: number) {
    const customer = await customers().where("id", "=", tenantId)
        .select(["id", "name", "email", "country_code", "status"]).executeTakeFirst();
    if (!customer) return;

    const [settings, branding, members, apps, clients, limits, usage, flags, activity] = await Promise.all([
        db.selectFrom("tenant_settings").select(["currency", "time_zone", "locale"])
            .where("tenant_id", "=", tenantId).executeTakeFirst(),
        db.selectFrom("tenant_branding").select(["display_name", "support_email"])
            .where("tenant_id", "=", tenantId).executeTakeFirst(),
        db.selectFrom("tenant_memberships as m").innerJoin("users as u", "u.id", "m.user_id")
            .select(["u.email", "m.status", "m.is_owner"]).where("m.tenant_id", "=", tenantId)
            .where("m.deleted_at", "is", null).where("u.deleted_at", "is", null).orderBy("u.email").execute(),
        db.selectFrom("tenant_applications").select(["name", "environment", "status"])
            .where("tenant_id", "=", tenantId).where("deleted_at", "is", null).orderBy("name").execute(),
        db.selectFrom("tenant_api_clients").select(["name", "status"]).where("tenant_id", "=", tenantId)
            .where("deleted_at", "is", null).orderBy("name").execute(),
        db.selectFrom("tenant_usage_limits").select(["metric", "period", "soft_limit", "hard_limit"])
            .where("tenant_id", "=", tenantId).orderBy("metric").execute(),
        db.selectFrom("tenant_usage_records").select("metric")
            .select(eb => eb.fn.sum<string>("quantity").as("total"))
            .where("tenant_id", "=", tenantId).groupBy("metric").orderBy("metric").execute(),
        db.selectFrom("tenant_feature_flags").select(["feature_key", "is_enabled"])
            .where("tenant_id", "=", tenantId).orderBy("feature_key").execute(),
        db.selectFrom("tenant_audit_logs").select(["action", "outcome", "created_at"])
            .where("tenant_id", "=", tenantId).orderBy("created_at", "desc").limit(10).execute(),
    ]);
    return { customer, settings, branding, members, apps, clients, limits, usage, flags, activity };
}

const workspace = z.object({
    tenant: id, display: name, support: z.string().trim().email().max(254).or(z.literal("")),
    currency,
    zone: z.string().trim().min(1).max(100).refine(value => {
        try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; }
        catch { return false; }
    }, "Enter a valid time zone, e.g. Asia/Colombo."),
    locale: z.string().trim().max(32).refine(value => {
        try { return Intl.DateTimeFormat.supportedLocalesOf([value]).length === 1; }
        catch { return false; }
    }, "Enter a valid locale, e.g. en-US."),
});

export async function saveWorkspace(data: Record<string, unknown>, actor: number) {
    const input = workspace.parse(data);
    const now = timestamp();
    await db.transaction().execute(async trx => {
        await lockCustomer(trx, input.tenant);
        const settings = { time_zone: input.zone, currency: input.currency, locale: input.locale };
        const branding = { display_name: input.display, support_email: input.support || null };
        const previous = await trx.selectFrom("tenant_settings").select("tenant_id")
            .where("tenant_id", "=", input.tenant).executeTakeFirst();
        if (previous) {
            await trx.updateTable("tenant_settings").set({ ...settings, updated_at: now })
                .where("tenant_id", "=", input.tenant).execute();
        } else {
            await trx.insertInto("tenant_settings").values({ tenant_id: input.tenant, ...settings }).execute();
        }
        const brand = await trx.selectFrom("tenant_branding").select("tenant_id")
            .where("tenant_id", "=", input.tenant).executeTakeFirst();
        if (brand) {
            await trx.updateTable("tenant_branding").set({ ...branding, updated_at: now })
                .where("tenant_id", "=", input.tenant).execute();
        } else {
            await trx.insertInto("tenant_branding").values({ tenant_id: input.tenant, ...branding }).execute();
        }
        await trx.insertInto("tenant_audit_logs").values({
            tenant_id: input.tenant, actor_type: "user", actor_id: String(actor),
            action: "workspace.settings.updated", resource_type: "tenant", resource_id: String(input.tenant),
            outcome: "success", severity: "info",
        }).execute();
    });
}
