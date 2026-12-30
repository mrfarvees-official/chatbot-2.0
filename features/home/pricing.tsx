import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { listedPrices } from "@/features/parent/subscriptions/service";
import { getCurrentUser } from "@/features/auth/server/session";

const cycles = {
    monthly: "month", quarterly: "quarter", semi_annually: "6 months", annually: "year",
};

async function PriceCards() {
    await connection();
    const [rows, user] = await Promise.all([listedPrices(), getCurrentUser()]);
    const plans = new Map<number, typeof rows>();
    for (const row of rows) {
        const rates = plans.get(row.id) ?? [];
        rates.push(row);
        plans.set(row.id, rates);
    }
    if (!plans.size) return <p className="text-center">No plans are listed right now.</p>;
    return (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,245px),1fr))] gap-5 text-left">
            {Array.from(plans, ([id, rates]) => {
                const plan = rates[0];
                const free = rates.every(rate => Number(rate.amount) === 0);
                const description = plan.description?.trim();
                return (
                    <article key={id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                        <h3 className="text-xl font-semibold tracking-tight">{plan.name}</h3>
                        <div className="my-5 space-y-2">
                            {rates.map(rate => (
                                <p key={rate.currency + rate.billing_cycle} className="flex flex-wrap items-baseline gap-1">
                                    <span className="text-[36px] font-semibold tracking-tight">
                                        {new Intl.NumberFormat("en-US", { style: "currency", currency: rate.currency,
                                            minimumFractionDigits: 0, maximumFractionDigits: 4 }).format(Number(rate.amount))}
                                    </span>
                                    <span className="text-sm text-slate-500 dark:text-slate-400">{rate.currency} / {cycles[rate.billing_cycle]}</span>
                                </p>
                            ))}
                        </div>
                        {description && !/\b(template|temp description|plan description)\b/i.test(description) &&
                            <p className="mb-6 whitespace-pre-line break-words text-sm leading-relaxed">{description}</p>}
                        <div className="mt-auto border-t border-slate-200 pt-5 dark:border-slate-700">
                            <Link href={user ? "/admin/dashboard" : free ? "/register" : "/register?plan=trial"}
                                className="flex items-center justify-center gap-2 rounded-lg border border-blue-600 px-4 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-600 hover:text-white dark:text-blue-300">
                                {user ? "Open dashboard" : free ? "Start free" : "Try free for 7 days"} <ArrowRight size={16} />
                            </Link>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}

export function Pricing() {
    return (
        <section className="bg-slate-50 px-5 py-20 text-center dark:bg-slate-950 sm:px-10 lg:py-24" id="pricing">
            <div className="mx-auto max-w-[1240px]">
                <p className="text-xs font-semibold uppercase tracking-[.18em] text-blue-600 dark:text-blue-400">Pricing</p>
                <h2 className="mt-3 text-4xl font-semibold tracking-[-.05em] sm:text-5xl">Choose your workspace plan</h2>
                <p className="mx-auto mb-10 mt-4 max-w-xl text-slate-600 dark:text-slate-300">
                    Start free or try the workspace for seven days. Your provider can assign a paid plan when you’re ready.
                </p>
                <Suspense fallback={<p role="status">Loading prices…</p>}><PriceCards /></Suspense>
                <p className="mt-7 flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                    <Check size={16} className="text-blue-600" /> No automatic charge when your trial ends.
                </p>
            </div>
        </section>
    );
}

const questions = [
    ["What happens after seven days?", "Your workspace switches to Free unless you upgrade. You can still upgrade later from your dashboard."],
    ["How do I invite my team?", "Open User Management, choose the workspace, then select Invite user. Enter a teammate’s email, choose a role and share the private link."],
    ["Can I belong to more than one workspace?", "Yes. Sign in with the email on each invitation. Your dashboard lists your workspaces, and each one has its own members and roles."],
    ["How do I upgrade?", "As a workspace owner, open Upgrade plan on your dashboard. Choose an available price and confirm. Billing is handled manually. If a listed plan is missing, ask your provider to assign it."],
];

export function Questions() {
    return (
        <section id="faq" className="mx-auto max-w-3xl px-6 py-20">
            <h2 className="mb-9 text-center text-3xl font-semibold tracking-tight sm:text-4xl">Frequently asked questions</h2>
            {questions.map(([question, answer]) => (
                <details key={question} className="group border-b border-slate-200 dark:border-slate-700">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-medium">
                        {question} <ChevronDown size={18} className="shrink-0 group-open:rotate-180" />
                    </summary>
                    <p className="pb-5 leading-7 text-slate-600 dark:text-slate-300">{answer}</p>
                </details>
            ))}
        </section>
    );
}

export function PublicFooter() {
    return (
        <footer className="border-t border-slate-200 px-6 py-9 pb-24 text-sm dark:border-slate-800">
            <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-5">
                <Link className="text-lg font-bold tracking-tight" href="/">{process.env.NEXT_PUBLIC_APP ?? "DataBridge"}</Link>
                <div className="flex gap-6"><Link href="/#features">Features</Link><Link href="/pricing">Pricing</Link><Link href="/#faq">FAQ</Link></div>
            </div>
        </footer>
    );
}
