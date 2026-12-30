"use client";

import { useActionState } from "react";
import { joinWorkspace } from "./accept-action";
import AuthLoading from "@/features/auth/components/auth-loading";

export default function AcceptInvite({ email }: { email: string }) {
    const [error, action, pending] = useActionState(joinWorkspace, "");
    return (
        <main className="mx-auto mt-16 w-full max-w-md space-y-5 px-6">
            <h1 className="text-2xl font-semibold">Join a workspace</h1>
            <p>You’re signed in as {email}. Only accept links you received from a trusted workspace administrator.</p>
            <form action={action} onSubmit={event => {
                const token = event.currentTarget.querySelector<HTMLInputElement>("[name=token]");
                if (token) token.value = window.location.hash.slice(1);
            }}>
                <input type="hidden" name="token" />
                {error && <p role="alert" className="mb-3 text-red-600">{error}</p>}
                <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 text-white">Accept invitation</button>
            </form>
            {pending && <AuthLoading message="Joining your workspace…" />}
        </main>
    );
}
