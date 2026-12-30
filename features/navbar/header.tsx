import Link from "next/link";
import { Suspense } from "react";
import { ArrowUpRight } from "lucide-react";
import { getCurrentUser } from "@/features/auth/server/session";
import AccountMenu from "./account-menu";
import PublicLinks from "./public-links";

async function AuthNavigation() {
    const user = await getCurrentUser();
    if (user) return <AccountMenu user={user} />;
    return (
        <div className="flex items-center gap-4 text-sm font-medium sm:gap-7">
            <Link href="/login" className="hover:text-blue-600">Log in</Link>
            <Link href="/register" className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-white hover:bg-blue-700 sm:px-5">
                Get started <ArrowUpRight size={16} className="hidden sm:block" />
            </Link>
        </div>
    );
}

export default function Header() {
    return (
        <header className="relative z-30 shrink-0 border-b border-slate-200 bg-white text-slate-950 dark:border-slate-800 dark:bg-slate-950 dark:text-white">
            <div className="mx-auto flex h-[76px] max-w-[1352px] items-center justify-between px-4 sm:px-10 lg:px-14">
                <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-[-0.045em] sm:text-[23px]">
                    <svg width="36" height="34" viewBox="0 0 36 34" fill="none" aria-hidden className="w-7 sm:w-9">
                        <path d="M2 27V15C11 15 11 5 20 5H34V12H21C13 12 12 22 2 22" fill="#2363fa" />
                        <path d="M2 24C14 24 14 14 23 14H34V21H25C18 21 17 31 6 31H2Z" fill="#2363fa" />
                    </svg>
                    {process.env.NEXT_PUBLIC_APP ?? "DataBridge"}
                </Link>
                <Suspense fallback={null}><PublicLinks /></Suspense>
                <Suspense fallback={<div className="h-10 w-28" />}><AuthNavigation /></Suspense>
            </div>
        </header>
    );
}
