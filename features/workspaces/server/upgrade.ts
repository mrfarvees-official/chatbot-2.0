"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/features/auth/server/guards";
import { ManagementError } from "@/features/parent/shared/server";
import { subscribe } from "@/features/parent/subscriptions/service";

export async function upgrade(_previous: string, data: FormData) {
    const { user } = await requireAuth();
    try {
        const tenant = String(data.get("tenant"));
        await subscribe({ tenant, price: data.get("price-" + tenant) }, user.id);
    } catch (error) {
        return error instanceof ManagementError ? error.message : "Upgrade unavailable. Refresh and try again.";
    }
    revalidatePath("/admin", "layout");
    return "";
}
