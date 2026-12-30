import Upgrade from "./upgrade";
import Link from "next/link";
import { Building2, ArrowUpRight, Boxes } from "lucide-react";
import { listWorkspaces, listApplications, workspaceSubscriptions } from "../server/workspaces.service";

export async function Dashboard({ user }: { user: { id: number; firstName: string } }) {
    const [workspaces, subscriptions] = await Promise.all([
        listWorkspaces(user.id), workspaceSubscriptions(user.id),
    ]);
    return (
        <section className="mx-auto max-w-5xl space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">Welcome, {user.firstName}</h1>
            <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-medium">Your workspaces</h2>
                <Link href="/admin/all" className="flex items-center gap-1 text-sm text-blue-700 dark:text-blue-300">
                    All applications <ArrowUpRight size={15} />
                </Link>
            </div>
            {!workspaces.length && <p>You have no active customer workspaces.</p>}
            <ul className="grid gap-4 md:grid-cols-2">
                {workspaces.map(tenant => {
                    const plan = subscriptions.find(s => s.id === tenant.id);
                    return (
                        <li key={tenant.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                            <div className="mb-4 flex items-center justify-between">
                                <Building2 className="text-blue-600 dark:text-blue-400" />
                                <span className="text-xs font-medium">{tenant.is_owner ? "Owner" : "Member"}</span>
                            </div>
                            <h3 className="break-words font-semibold">{tenant.name}</h3>
                            <p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">{tenant.email} · {tenant.country_code}</p>
                            <p className="mt-4 border-t border-slate-200 pt-3 text-sm dark:border-slate-700">
                                {plan ? plan.name : "No subscription"}
                                {plan?.status === "trialing" && plan.trial_ends_at
                                    ? " · Ends " + new Date(plan.trial_ends_at).toISOString().slice(0, 10) + " UTC"
                                    : plan && " · " + plan.status}
                            </p>
                            {Boolean(tenant.is_owner) && (!plan || ["signup-free", "signup-trial"].includes(plan.slug)) &&
                                <Upgrade tenant={tenant.id} />}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export async function Applications({ userId }: { userId: number }) {
    const apps = await listApplications(userId);
    return (
        <section className="mx-auto max-w-5xl">
            <h1 className="text-2xl font-semibold">All applications</h1>
            <p className="mt-2 mb-6 text-sm text-slate-500 dark:text-slate-400">Applications across your active workspaces.</p>
            {!apps.length && <p className="rounded-xl border border-dashed border-slate-400 py-12 text-center">No applications connected yet.</p>}
            <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                {apps.map(app => (
                    <li key={app.id} className="flex flex-wrap items-center gap-4 py-4">
                        <Boxes className="text-blue-500" />
                        <div className="min-w-0 flex-1">
                            <h2 className="break-words font-medium">{app.name}</h2>
                            <p className="text-sm">{app.workspace} · {app.application_type.replaceAll("_", " ")}</p>
                        </div>
                        <span className="text-sm">{app.environment} · {app.status}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
