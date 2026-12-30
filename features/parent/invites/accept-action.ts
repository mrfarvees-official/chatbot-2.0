"use server";

import { requireAuth } from "@/features/auth/server/guards";
import { redirect } from "next/navigation";
import { acceptInvite } from "./service";

export async function joinWorkspace(_previous: string, form: FormData) {
    const { user } = await requireAuth();
    try {
        await acceptInvite(String(form.get("token")), user);
    } catch {
        return "This invitation is unavailable. Check that you signed in with the invited email and the link is still valid.";
    }
    redirect("/admin/dashboard");
}
