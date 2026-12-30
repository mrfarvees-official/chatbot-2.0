import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Building2, LayoutGrid, UsersRound, Check } from "lucide-react";
import { getCurrentUser } from "@/features/auth/server/session";
import { Pricing, Questions, PublicFooter } from "./pricing";

const features = [
    { icon: LayoutGrid, title: "Application hub", text: "Find your team's apps in one list, grouped by workspace." },
    { icon: UsersRound, title: "Team access", text: "Invite teammates, assign roles and manage who has access to each workspace." },
    { icon: Building2, title: "Multiple workspaces", text: "Switch between organizations while keeping their members and roles separate." },
];

const primary = "inline-flex items-center justify-center gap-3 rounded-lg bg-blue-600 px-6 py-3.5 font-semibold text-white transition-colors hover:bg-blue-500";

async function Start() {
    const user = await getCurrentUser();
    return (
        <Link href={user ? "/admin/dashboard" : "/register"} className={primary}>
            {user ? "Open dashboard" : "Get started free"} <ArrowRight size={19} />
        </Link>
    );
}

export default function Home() {
    return (
        <main className="font-sans text-slate-950 dark:text-white">
            <section className="relative isolate overflow-hidden bg-[#020d2b] text-white">
                <Image src="/databridge.webp" alt="" fill priority sizes="100vw"
                    className="-z-20 object-cover object-[73%_center] md:object-[55%_center]" />
                <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#010c2b]/95 via-[#010c2b]/70 to-[#010c2b]/40 md:via-[#010c2b]/15 md:to-transparent" />
                <div className="mx-auto flex min-h-[555px] max-w-[1352px] items-center px-5 py-16 sm:px-10 md:min-h-[clamp(560px,43vw,700px)] lg:px-14">
                    <div className="max-w-2xl">
                        <h1 className="text-[clamp(2.35rem,11vw,3.6rem)] md:text-[clamp(2.65rem,5.85vw,5.6rem)] leading-[1.055] font-semibold tracking-[-.061em]">
                            All your apps.<br />
                            <span className="bg-linear-to-r from-[#66d5ff] to-[#6fb5ff] md:to-[#4482ff] bg-clip-text text-transparent">One workspace.</span>
                        </h1>
                        <p className="mt-6 max-w-[28rem] text-[17px] leading-[1.65] text-blue-50/85 md:max-w-[42vw] lg:max-w-[30rem] lg:text-xl">
                            Give your team one place to find applications, invite members and manage access across organizations.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3 text-sm sm:text-base">
                            <Suspense fallback={<div className="h-13 w-46" />}><Start /></Suspense>
                            <Link href="/pricing" className="inline-flex items-center justify-center rounded-lg border border-white/35 bg-white/5 px-5 py-3.5 font-medium backdrop-blur-sm transition hover:bg-white/15 sm:px-6">
                                View pricing
                            </Link>
                        </div>
                        <p className="mt-5 flex items-center gap-2 text-sm text-blue-100/80">
                            <Check size={16} className="text-sky-300" /> 7-day trial · No credit card required
                        </p>
                    </div>
                </div>
            </section>
            <section id="features" aria-label="Features" className="mx-auto grid max-w-[1352px] gap-8 px-5 py-14 sm:px-10 md:grid-cols-3 md:gap-0 lg:px-14 lg:py-17">
                {features.map(({ icon: Icon, title, text }) => (
                    <article key={title} className="flex gap-4 md:flex-col md:border-l md:border-slate-200 md:px-7 md:first:border-0 md:first:pl-0 md:last:pr-0 lg:flex-row lg:px-9 dark:border-slate-800">
                        <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300">
                            <Icon size={25} strokeWidth={1.8} />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
                            <p className="mt-2 text-[15px] leading-6 text-slate-600 dark:text-slate-400">{text}</p>
                        </div>
                    </article>
                ))}
            </section>
            <Pricing />
            <Questions />
            <PublicFooter />
        </main>
    );
}
