import { requireParent } from "@/features/auth/server/guards";
import { optionResults } from "@/features/shared/options";
import { listPrices } from "@/features/parent/subscriptions/service";

export async function GET(request: Request) {
    await requireParent();
    const prices = await listPrices();
    return optionResults(request, prices.map(price => ({
        value: String(price.id),
        label: [price.name, price.currency, price.amount, price.billing_cycle.replace("_", " ")].join(" · "),
    })));
}
