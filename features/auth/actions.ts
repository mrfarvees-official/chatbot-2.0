"use server";

import { signupAddress } from "@/features/parent/invites/signup";
import { ManagementError } from "@/features/parent/shared/server";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
    authService,
    AuthError,
} from "./server/auth.service";

import {
    loginSchema,
    signupSchema,
} from "./schema";

import {
    revokeCurrentSession,
} from "./server/session";

import { requireGuest } from "./server/guards";

import type { AuthActionState } from "./types";



export async function loginAction(
    _state: AuthActionState,
    formData: FormData,
): Promise<AuthActionState> {
    await requireGuest();

    const result = loginSchema.safeParse({
        email: formData.get("email"),
        password: formData.get("password"),
    });

    if (!result.success) {
        return {
            fields: z.flattenError(result.error).fieldErrors,
        };
    }

    try {
        await authService.login(result.data);
    } catch (error) {
        if (error instanceof AuthError) {
            return { error: error.message };
        }

        return {
            error: "Unable to sign in. Please try again.",
        };
    }

    redirect("/admin/dashboard");
}

export async function invitedEmail(token: string) {
    await requireGuest();
    return signupAddress(token);
}

export async function signupAction(
    _state: AuthActionState,
    formData: FormData,
): Promise<AuthActionState> {
    await requireGuest();

    const result = signupSchema.safeParse({
        firstName: formData.get("firstName"),

        lastName: formData.get("lastName") ?? "",
        tenantName: formData.get("tenantName"),
        tenantEmail: formData.get("tenantEmail") ?? "",
        countryCode: formData.get("countryCode"),
        website: formData.get("website") ?? "",

        email: formData.get("email"),

        password: formData.get("password"),

        passwordConfirmation:
            formData.get("passwordConfirmation"),
    });

    if (!result.success) {
        return {
            fields: z.flattenError(result.error).fieldErrors,
        };
    }

    try {
        const plan = formData.get("plan");
        if (plan !== "free" && plan !== "trial") return { error: "Choose Free or the seven-day trial." };
        await authService.signup(result.data, { plan, token: String(formData.get("signupToken") ?? "") });
    } catch (error) {
        if (error instanceof ManagementError) return { error: error.message };
        return {
            error: "Unable to create an account with these details.",
        };
    }

    redirect("/admin/dashboard");
}

export async function logoutAction(): Promise<void> {
    await revokeCurrentSession();

    redirect("/login");
}
