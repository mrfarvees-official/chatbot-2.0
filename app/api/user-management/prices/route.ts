import { requireAuth } from "@/features/auth/server/guards";
import { optionResults } from "@/features/shared/options";
import { listPrices } from "@/features/parent/subscriptions/service";

export async function GET(request: Request) {
    await requireAuth();
    const prices = await listPrices(true);
    return optionResults(request, prices.map(row => ({
        value: String(row.id),
        label: [row.name, row.currency, row.amount, row.billing_cycle.replace("_", " ")].join(" · "),
    })));
}
