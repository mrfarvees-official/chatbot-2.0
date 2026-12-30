"use client";

import { useFormStatus } from "react-dom";
import { LogOut } from "lucide-react";
import { logoutAction } from "../actions";
import AuthLoading from "./auth-loading";

function SubmitButton () {
    const { pending } = useFormStatus();

    if (pending) return <AuthLoading message="Logging you out…" />;

    return (
        <button
            type="submit"
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950"
        >
            <LogOut size={17} aria-hidden /> Logout
        </button>
    );
}

export default function LogoutButton() {
    return (
        <form action={logoutAction}>
            <SubmitButton />
        </form>
    );
}
