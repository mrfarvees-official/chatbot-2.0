import { requireParent } from "@/features/auth/server/guards";
import { optionResults } from "@/features/shared/options";
import { customerOptions } from "@/features/parent/shared/server";
import { listProfiles } from "@/features/parent/billing-profiles/service";

export async function GET(request: Request) {
    await requireParent();
    const customers = await customerOptions();
    if (new URL(request.url).searchParams.get("billing") === "available") {
        const billed = new Set((await listProfiles()).map(row => String(row.tenant_id)));
        return optionResults(request, customers.filter(row => !billed.has(row.value)));
    }
    return optionResults(request, customers);
}
