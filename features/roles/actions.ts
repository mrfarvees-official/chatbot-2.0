"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { requireAuth } from "@/features/auth/server/guards";
import { ManagementError } from "@/features/parent/shared/server";
import { manageUser } from "./users";
import { saveRole } from "./service";

type Result = { error?: string; saved?: boolean; token?: string };

export async function manageWorkspaceAccess(_state: Result, form: FormData): Promise<Result> {
    const { user } = await requireAuth();
    let token: string | undefined;
    try {
        const data = Object.fromEntries(form);
        if (data.operation === "role") await saveRole(data, user.id);
        else token = await manageUser(data, user.id);
    } catch (error) {
        if (error instanceof ManagementError) return { error: error.message };
        if (error instanceof ZodError) return { error: error.issues[0].message };
        console.error("User management update failed", error instanceof Error ? error.name : "Unknown");
        return { error: "Could not save this change. Try again." };
    }
    revalidatePath("/admin", "layout");
    return { saved: true, token };
}
