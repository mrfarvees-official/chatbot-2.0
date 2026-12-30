"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import SearchSelect from "@/features/shared/search-select";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { z } from "zod";
import { invitedEmail, signupAction } from "../actions";
import AuthLoading from "./auth-loading";
import { signupSchema, type SignupInput } from "../schema";
import type { AuthActionState } from "../types";

type Field = keyof SignupInput;
type Input = {
    name: Field;
    label: string;
    type?: string;
    autoComplete: string;
    optional?: boolean;
    hint?: string;
};

const steps: { title: string; fields: Input[] }[] = [
    {
        title: "Account",
        fields: [
            { name: "firstName", label: "First name", autoComplete: "given-name" },
            { name: "lastName", label: "Last name", autoComplete: "family-name", optional: true },
            { name: "email", label: "Email address", type: "email", autoComplete: "email" },
        ],
    },
    {
        title: "Workspace",
        fields: [
            { name: "tenantName", label: "Workspace name", autoComplete: "organization" },
            { name: "countryCode", label: "Country or region", autoComplete: "country" },
            { name: "tenantEmail", label: "Workspace email", type: "email", autoComplete: "section-workspace email",
                optional: true, hint: "Leave blank to use your account email." },
            { name: "website", label: "Website", type: "url", autoComplete: "url",
                optional: true, hint: "Include https:// or http://." },
        ],
    },
    {
        title: "Security",
        fields: [
            { name: "password", label: "Password", type: "password", autoComplete: "new-password",
                hint: "Use 15 to 128 characters." },
            { name: "passwordConfirmation", label: "Confirm password", type: "password", autoComplete: "new-password" },
        ],
    },
    { title: "Plan", fields: [] },
];

type Errors = NonNullable<AuthActionState["fields"]>;

function firstError(errors: Errors) {
    return steps.flatMap(step => step.fields).find(field => errors[field.name]?.length);
}

function validate(data: FormData) {
    const result = signupSchema.safeParse(Object.fromEntries(data));
    return result.success ? {} : z.flattenError(result.error).fieldErrors;
}

export default function RegistrationForm({ initialPlan = "free" }: { initialPlan?: "free" | "trial" }) {
    const [invitation, setInvitation] = useState<{ token: string; email: string | null }>();
    useEffect(() => {
        let active = true;
        const token = window.location.hash.slice(1);
        if (!token) return;
        invitedEmail(token).then(email => {
            if (active) setInvitation({ token, email });
        }).catch(() => {
            if (active) setInvitation({ token, email: null });
        });
        return () => { active = false; };
    }, []);
    const [plan, setPlan] = useState(initialPlan);
    const form = useRef<HTMLFormElement>(null);
    const [step, setStep] = useState(0);
    const [errors, setErrors] = useState<Errors>({});
    const [error, setError] = useState<string>();
    const [pending, startTransition] = useTransition();
    const last = step === steps.length - 1;

    function showStep(index: number, field = steps[index].fields[0]?.name ?? "plan-" + plan) {
        setStep(index);
        requestAnimationFrame(() => {
            const input = form.current?.querySelector("#" + field);
            if (input instanceof HTMLElement) input.focus();
        });
    }

    function navigate(target: number, data: FormData) {
        const issues: Errors = validate(data);
        for (let i = 0; i < target; i++) {
            const fields = steps[i].fields;
            const invalid = fields.find(field => issues[field.name]?.length);
            if (invalid) {
                setErrors(previous => ({
                    ...previous,
                    ...Object.fromEntries(fields.map(({ name }) => [name, issues[name]])),
                }));
                showStep(i, invalid.name);
                return;
            }
        }
        if (target < steps.length) {
            showStep(target);
            return;
        }

        startTransition(async () => {
            data.set("plan", plan);
            data.set("signupToken", invitation?.token ?? window.location.hash.slice(1));
            const result = await signupAction({}, data);
            const fields = result.fields ?? {};
            setErrors(fields);
            setError(result.error);
            const invalid = firstError(fields);
            if (invalid) {
                showStep(steps.findIndex(s => s.fields.includes(invalid)), invalid.name);
            }
        });
    }

    function validateField(name: string, blur: boolean) {
        if (!form.current) return;
        const data = new FormData(form.current);
        const issues: Errors = validate(data);
        setErrors(previous => {
            const next = { ...previous };
            if (blur || previous[name]) next[name] = issues[name];
            if (name === "password" && data.get("passwordConfirmation")) {
                next.passwordConfirmation = issues.passwordConfirmation;
            }
            return next;
        });
    }

    if (invitation && !invitation.email) {
        return <p role="alert">This signup link is unavailable. Ask the sender for a new invitation.</p>;
    }

    return (
        <form ref={form} method="post" noValidate className="space-y-5" onSubmit={event => {
            event.preventDefault();
            if (!pending) navigate(step + 1, new FormData(event.currentTarget));
        }}>
            {pending && <AuthLoading message="Creating your account and workspace. Please be patient…" />}
            {invitation && <p className="text-sm">Tenant Owner invitation for <strong>{invitation.email}</strong></p>}
            <nav aria-label="Registration steps" className="flex border-b border-slate-200 dark:border-slate-700">
                {steps.map(({ title }, index) => (
                    <button key={title} type="button" disabled={pending}
                        aria-current={step === index ? "step" : undefined}
                        onClick={() => {
                            if (index <= step) showStep(index);
                            else if (form.current) navigate(index, new FormData(form.current));
                        }}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 border-b-2 border-transparent py-3 text-sm font-medium text-slate-500 aria-current:border-emerald-600 aria-current:text-emerald-700 dark:aria-current:text-emerald-400">
                        {index < step && <Check size={15} aria-hidden />}
                        {title}
                    </button>
                ))}
            </nav>
            {last && <fieldset disabled={pending} className="space-y-2">
                <legend className="mb-2 text-sm font-semibold">Choose your starting plan</legend>
                {(["free", "trial"] as const).map(option => (
                    <label key={option} className="flex cursor-pointer items-start gap-3 rounded-xl border p-3 has-checked:border-emerald-600 has-checked:bg-emerald-50 dark:has-checked:bg-emerald-950">
                        <input type="radio" id={"plan-" + option} name="startingPlan" className="mt-1 accent-emerald-700"
                            checked={plan === option} onChange={() => setPlan(option)} />
                        <span className="text-sm">
                            <strong>{option === "free" ? "Free" : "7-day trial"}</strong>
                            <span className="block">{option === "free" ? "Stay on Free until you upgrade." :
                                "Starts at signup. Returns to Free after seven days unless you upgrade. No automatic charge."}</span>
                        </span>
                    </label>
                ))}
            </fieldset>}

            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            {steps.slice(0, -1).map(({ title, fields }, index) => (
                <fieldset key={title} hidden={index !== step} disabled={pending} className="space-y-4">
                    <legend className="sr-only">{title}</legend>
                    {index === 1 && <p className="text-sm">You’ll be the owner of this new workspace.</p>}
                    {fields.map(({ name, label, type, autoComplete, optional, hint }) => {
                        const message = errors[name]?.[0];
                        const props = {
                            id: name, name, autoComplete, required: !optional,
                            "aria-invalid": Boolean(message),
                            "aria-describedby": message || hint ? name + "-note" : undefined,
                            className: "w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 outline-emerald-600 aria-invalid:border-red-500 dark:border-slate-600 dark:scheme-dark",
                            onBlur: () => validateField(name, true),
                            onChange: () => {
                                setError(undefined);
                                validateField(name, false);
                            },
                        };
                        return (
                            <div key={name} className="space-y-1.5">
                                <label htmlFor={name} className="text-sm font-medium">
                                    {label} {optional && <span className="font-normal text-slate-500">(optional)</span>}
                                </label>
                                {name === "countryCode" ? (
                                    <SearchSelect name={name} label={label} className={props.className} required
                                        endpoint="/api/countries" invalid={Boolean(message)} describedBy={props["aria-describedby"]}
                                        onBlur={props.onBlur} onSelect={props.onChange} />
                                ) : name === "email" && invitation ? (
                                    <input {...props} type="email" readOnly value={invitation.email ?? ""} />
                                ) : <input {...props} type={type ?? "text"} />}
                                {(message || hint) && (
                                    <p id={name + "-note"} aria-live="polite"
                                        className={message ? "text-sm text-red-600 dark:text-red-400" : "text-sm text-slate-500"}>
                                        {message ?? hint}
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </fieldset>
            ))}
            <div className="flex gap-3">
                {step > 0 && (
                    <button type="button" disabled={pending} onClick={() => showStep(step - 1)}
                        className="cursor-pointer rounded-lg border border-slate-300 px-5 py-2.5">
                        Back
                    </button>
                )}
                <button type="submit" disabled={pending}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 font-medium text-white hover:bg-emerald-800 disabled:opacity-60">
                    {last ? "Create account" : "Continue"}
                    {!last && <ArrowRight size={17} aria-hidden />}
                </button>
            </div>
            <p className="text-center text-sm">
                Already have an account? <Link href="/login" className="underline">Login</Link>
            </p>
        </form>
    );
}
