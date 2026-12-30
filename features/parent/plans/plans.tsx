import Records, { type Command, type Field } from "../shared/records";
import { listPlans } from "./service";

function editor(plan?: Awaited<ReturnType<typeof listPlans>>[number]): Command {
    const fields: Field[] = [
        { name: "name", label: "Plan name", initial: plan?.name },
        { name: "slug", label: "Slug", initial: plan?.slug, hint: "Use a unique key, such as team-pro." },
        { name: "description", label: "Description", type: "textarea", optional: true, initial: plan?.description ?? "" },
        { name: "status", label: "Status", initial: plan?.status ?? "draft",
            options: ["draft", "active", "archived"].map(value => ({ value, label: value })) },
        { name: "amount", label: "Price", type: "number", initial: String(plan?.amount ?? "0") },
        { name: "currency", label: "Currency", initial: plan?.currency ?? "USD" },
        { name: "cycle", label: "Billing cycle", initial: plan?.billing_cycle ?? "monthly",
            options: ["monthly", "quarterly", "semi_annually", "annually"].map(value => ({ value, label: value.replace("_", " ") })) },
    ];
    return { operation: "plan", label: plan ? "Edit plan" : "Create plan", fields,
        values: plan ? { id: String(plan.id) } : {},
        note: plan ? "A new currency or cycle adds a price. Existing subscriptions keep their original rate." : undefined };
}

export default async function Plans() {
    const plans = await listPlans();
    return <Records title="Plans" description="Manage plan availability and prices by billing cycle."
        columns={["Plan", "Slug", "Price", "Cycle", "Status"]} create={editor()}
        empty="Create your first plan to start offering subscriptions."
        rows={plans.map(plan => ({
            key: plan.id + ":" + plan.priceId, status: plan.status,
            cells: [plan.name, plan.slug, plan.amount == null ? "Unpriced" : plan.currency + " " + plan.amount,
                plan.billing_cycle?.replace("_", " ") ?? "—", plan.status],
            actions: [editor(plan)],
        }))} />;
}
