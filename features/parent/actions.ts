"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireParent } from "@/features/auth/server/guards";
import { ManagementError } from "./shared/server";
import { savePlan } from "./plans/service";
import { saveWorkspace } from "./customers/detail.service";
import { saveCustomer } from "./customers/service";
import { saveProfile } from "./billing-profiles/service";
import { subscribe, changeSubscription } from "./subscriptions/service";
import { signupInvite, revokeSignup } from "./invites/signup";
import { invite, revokeInvite } from "./invites/service";

type Result = { error?: string; saved?: boolean; token?: string };

export async function manage(_state: Result, form: FormData): Promise<Result> {
    const { user } = await requireParent();
    const data = Object.fromEntries(form);
    let token: string | undefined;
    try {
        switch (data.operation) {
            case "workspace": await saveWorkspace(data, user.id); break;
            case "plan": await savePlan(data); break;
            case "customer": await saveCustomer(data, user.id); break;
            case "billing": await saveProfile(data); break;
            case "subscribe": await subscribe(data); break;
            case "status": await changeSubscription(data); break;
            case "signupInvite": token = await signupInvite(data, user.id); break;
            case "revokeSignup": await revokeSignup(data); break;
            case "invite": token = await invite(data, user.id); break;
            case "revoke": await revokeInvite(data, user.id); break;
            default: return { error: "Unknown operation." };
        }
    } catch (error) {
        if (error instanceof ManagementError) return { error: error.message };
        if (error instanceof z.ZodError) {
            const issue = error.issues[0];
            return { error: String(issue.path[0]) + ": " + issue.message };
        }
        if (error instanceof Error && "code" in error &&
            ["23505", "SQLITE_CONSTRAINT_UNIQUE", "ER_DUP_ENTRY", "2601", "2627"].includes(String(error.code))) {
            return { error: "That record already exists. Check the details and try again." };
        }
        console.error("Parent operation failed", data.operation, error instanceof Error ? error.name : "Unknown");
        return { error: "Could not save changes. Check the database migrations and try again." };
    }
    revalidatePath("/admin", "layout");
    return { saved: true, token };
}
