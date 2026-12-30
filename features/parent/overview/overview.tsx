import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { parentSummary } from "./service";

export default async function Overview() {
    const { organization, clients, plans, subscriptions, members } = await parentSummary();
    const metrics = [
        { title: "Active customers", count: clients, section: "customers" },
        { title: "Active plans", count: plans, section: "plans" },
        { title: "Active subscriptions", count: subscriptions, section: "subscriptions" },
    ];
    return (
        <section className="mx-auto max-w-6xl space-y-7">
            <header>
                <p className="mb-2 text-sm font-medium text-blue-700 dark:text-blue-300">Parent organization</p>
                <h1 className="text-2xl font-semibold tracking-tight">{organization.name}</h1>
                <p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">{organization.email} · {organization.country_code}</p>
            </header>
            <div className="grid gap-4 lg:grid-cols-3">
                {metrics.map(metric => (
                    <Link key={metric.section} href={"/admin/parent/" + metric.section}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-blue-500 dark:border-slate-700 dark:bg-slate-900">
                        <span className="flex items-center justify-between gap-2 text-sm">{metric.title}<ArrowUpRight size={16} /></span>
                        <strong className="mt-3 block text-3xl font-semibold tabular-nums">{metric.count}</strong>
                    </Link>
                ))}
            </div>
            <h2 className="text-lg font-semibold">Organization team</h2>
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                {members.map(member => (
                    <li key={member.email} className="flex items-center justify-between gap-4 py-3">
                        <div><p className="font-medium">{member.first_name} {member.last_name}</p>
                            <p className="break-all text-sm text-slate-500 dark:text-slate-400">{member.email}</p>
                        </div>
                        <span className="text-sm">{member.is_owner ? "Owner" : "Staff"}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
