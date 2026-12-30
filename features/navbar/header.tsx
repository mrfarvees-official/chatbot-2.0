import Link from "next/link";
import { Suspense } from "react";

import {
    getCurrentUser,
} from "@/features/auth/server/session";

import AccountMenu from "./account-menu";
import Image from "next/image";

async function AuthNavigation() {
    const user = await getCurrentUser();

    if (!user) {
        return (
            <div className="flex items-center gap-3">
                <Link href="/">Home</Link>

                <Link href="/login">
                    Login
                </Link>

                <Link
                    href="/register"
                    className="rounded-md bg-emerald-700 px-4 py-2 text-white"
                >
                    Register
                </Link>

            </div>
        );
    }

    return <AccountMenu user={user} />;
}

export default function Header() {
    return (
        <header className="px-3 py-3 border-b border-gray-300 shadow text-slate-900 sm:px-6 dark:bg-slate-900 dark:text-slate-100">

            <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">
                    <Image src={"/favicon.ico"} width={24} height={24} alt="logo" />

                    <Link href="/" className="font-semibold">
                        {process.env.NEXT_PUBLIC_APP}
                    </Link>
                </div>

                <nav className="flex items-center gap-4">

                    <Suspense
                        fallback={
                            <div className="h-10" />
                        }
                    >
                        <AuthNavigation />
                    </Suspense>

                </nav>

            </div>

        </header>
    );
}
