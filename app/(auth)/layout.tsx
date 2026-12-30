import {
    Suspense,
    type ReactNode,
} from "react";

import { requireGuest } from "@/features/auth/server/guards";
import AuthLoading from "@/features/auth/components/auth-loading";

async function GuestContent({
    children,
}: {
    children: ReactNode;
}) {
    await requireGuest();

    return children;
}

export default function AuthLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <main className="flex min-h-screen justify-center items-center p-6">

            <div className="w-full max-w-md">

                <Suspense fallback={<AuthLoading message="Checking your session…" />}>

                    <GuestContent>
                        {children}
                    </GuestContent>

                </Suspense>

            </div>

        </main>
    );
}
