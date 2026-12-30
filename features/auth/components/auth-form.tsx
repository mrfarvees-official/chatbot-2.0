"use client";

import { useActionState } from "react";
import Link from "next/link";

import { loginAction } from "../actions";
import AuthLoading from "./auth-loading";

import type { AuthActionState } from "../types";

const initialState: AuthActionState = {};

const loginFields = [
    {
        name: "email",
        label: "Email address",
        type: "email",
        autoComplete: "email",
        required: true,
    },
    {
        name: "password",
        label: "Password",
        type: "password",
        autoComplete: "current-password",
        required: true,
    },
];

export default function AuthForm() {
    const [state, action, pending] = useActionState(loginAction, initialState);
    return (
        <form action={action} className="space-y-3">
            {pending && <AuthLoading message="Logging you in…" />}

            {state.error && (
                <p role="alert" className="text-sm text-red-500">
                    {state.error}
                </p>
            )}

            {loginFields.map(field => (
                <div key={field.name} className="space-y-1">

                    <label htmlFor={field.name}>
                        {field.label}
                    </label>

                    <input
                        id={field.name}
                        name={field.name}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        required={field.required}
                        aria-invalid={
                            Boolean(state.fields?.[field.name]?.length)
                        }
                        className="w-full rounded-md border px-3 py-2"
                    />

                    {state.fields?.[field.name]?.map(error => (
                        <p
                            key={error}
                            className="text-sm text-red-500"
                        >
                            {error}
                        </p>
                    ))}

                </div>
            ))}

            <button
                type="submit"
                disabled={pending}
                className="w-full cursor-pointer rounded-md bg-emerald-700 px-4 py-2 text-white disabled:opacity-50"
            >
                Login
            </button>

            <p className="text-center text-sm">
                Don&apos;t have an account?

                {" "}

                <Link
                    href="/register"
                    className="underline"
                >
                    Register
                </Link>
            </p>

        </form>
    );
}
