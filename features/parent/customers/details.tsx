import Link from "next/link";
import { notFound } from "next/navigation";
import { customerDetails } from "./detail.service";
import { EditorButton } from "../shared/records";
import { id } from "../shared/server";

function List({ title, rows }: { title: string; rows: string[][] }) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
            <h2 className="mb-3 font-semibold">{title}</h2>
            {!rows.length && <p className="text-sm text-slate-500 dark:text-slate-400">No records yet.</p>}
            <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
                {rows.map(([label, value], index) => (
                    <li key={index} className="flex flex-wrap justify-between gap-2 py-2">
                        <span className="break-all">{label}</span>
                        <span className="text-slate-500 dark:text-slate-400">{value}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default async function CustomerDetails({ customerId }: { customerId: string }) {
    const parsed = id.safeParse(customerId);
    if (!parsed.success) notFound();
    const data = await customerDetails(parsed.data);
    if (!data) notFound();
    const { customer, settings, branding, members, apps, clients, limits, usage, flags, activity } = data;
    return (
        <article className="mx-auto max-w-5xl space-y-5">
            <Link href="/admin/parent/customers" className="text-sm text-blue-600 dark:text-blue-300">← Customers</Link>
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="break-words text-2xl font-semibold">{customer.name}</h1>
                    <p className="break-all text-sm">{customer.email} · {customer.country_code} · {customer.status}</p>
                </div>
                {customer.status === "active" && <EditorButton command={{
                    operation: "workspace", label: "Edit workspace", values: { tenant: String(customer.id) },
                    fields: [
                        { name: "display", label: "Display name", initial: branding?.display_name ?? customer.name },
                        { name: "support", label: "Support email", optional: true, type: "email", initial: branding?.support_email ?? "" },
                        { name: "currency", label: "Currency", initial: settings?.currency ?? "USD" },
                        { name: "zone", label: "Time zone", initial: settings?.time_zone ?? "UTC" },
                        { name: "locale", label: "Locale", initial: settings?.locale ?? "en" },
                    ],
                }} />}
            </header>
            <div className="grid gap-4 lg:grid-cols-2">
                <List title="Workspace" rows={[
                    ["Display name", branding?.display_name ?? customer.name],
                    ["Support", branding?.support_email ?? "—"],
                    ["Currency", settings?.currency ?? "USD"],
                    ["Time zone", settings?.time_zone ?? "UTC"],
                    ["Locale", settings?.locale ?? "en"],
                ]} />
                <List title="Members" rows={members.map(m => [m.email, (m.is_owner ? "Owner" : "Member") + " · " + m.status])} />
                <List title="Applications" rows={apps.map(a => [a.name, a.environment + " · " + a.status])} />
                <List title="API clients" rows={clients.map(c => [c.name, c.status])} />
                <List title="Lifetime usage" rows={usage.map(u => [u.metric, String(u.total)])} />
                <List title="Usage limits" rows={limits.map(l => [l.metric + " · " + l.period, "Soft: " + (l.soft_limit ?? "—") + " / Hard: " + (l.hard_limit ?? "—")])} />
                <List title="Feature flags" rows={flags.map(f => [f.feature_key, f.is_enabled ? "Enabled" : "Disabled"])} />
                <List title="Recent activity" rows={activity.map(a => [a.action, a.outcome + " · " + new Date(a.created_at).toISOString().slice(0, 10)])} />
            </div>
        </article>
    );
}
