import Records, { type Command } from "../shared/records";
import { customerOptions } from "../shared/server";
import { listPrices, listSubscriptions } from "./service";

export default async function Subscriptions() {
    const [rows, prices, customers] = await Promise.all([listSubscriptions(), listPrices(), customerOptions()]);
    const options = prices.map(price => ({
        value: String(price.id),
        label: [price.name, price.currency, price.amount, price.billing_cycle.replace("_", " ")].join(" · "),
    }));
    const hint = !customers.length ? "Add an active customer to start a subscription."
        : !options.length ? "Activate a plan with a price before assigning a subscription." : undefined;
    return <Records title="Subscriptions" description="Assign manual plans and manage their lifecycle."
        columns={["Customer", "Plan", "Rate", "Started", "Status"]}
        create={hint ? undefined : {
            label: "Start subscription", operation: "subscribe",
            note: "Starts immediately. Payments are handled manually.",
            fields: [{ name: "tenant", label: "Customer", options: customers },
                { name: "price", label: "Plan and price", options }],
        }} hint={hint} empty="No subscriptions have been assigned."
        rows={rows.map(row => {
            const actions: Command[] = [];
            function change(label: string, status: string) {
                actions.push({ label, operation: "status", values: { id: String(row.id), status },
                    note: label + " for " + row.customer + " on " + row.plan + "?" });
            }
            if (row.status === "active") change("Pause", "paused");
            if (row.status === "paused") change("Resume", "active");
            if (!["cancelled", "expired"].includes(row.status)) change("Cancel subscription", "cancelled");
            return {
                key: String(row.id), status: row.status, actions,
                cells: [row.customer, row.plan, row.currency + " " + row.amount + " / " + row.billing_cycle.replace("_", " "),
                    new Date(row.starts_at).toISOString().slice(0, 10), row.status],
            };
        })} />;
}
