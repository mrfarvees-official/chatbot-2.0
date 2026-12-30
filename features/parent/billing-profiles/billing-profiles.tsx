import Records, { type Command } from "../shared/records";
import { customerOptions } from "../shared/server";
import { listProfiles } from "./service";

export default async function BillingProfiles() {
    const [profiles, customers] = await Promise.all([listProfiles(), customerOptions()]);
    const available = customers.filter(option => !profiles.some(p => String(p.tenant_id) === option.value));
    function editor(profile?: typeof profiles[number]): Command {
        return {
            label: profile ? "Edit billing profile" : "Add billing profile", operation: "billing",
            values: profile ? { tenant: String(profile.tenant_id) } : {},
            note: profile?.customer,
            fields: [
                ...profile ? [] : [{ name: "tenant", label: "Customer", endpoint: "/api/parent/customers?billing=available" }],
                { name: "name", label: "Billing name", initial: profile?.billing_name },
                { name: "email", label: "Billing email", type: "email", initial: profile?.billing_email },
                { name: "telephone", label: "Telephone", optional: true, initial: profile?.billing_telephone ?? "" },
                { name: "vat", label: "VAT number", optional: true, initial: profile?.vat_number ?? "" },
                { name: "currency", label: "Currency", initial: profile?.currency ?? "USD" },
            ],
        };
    }
    return <Records title="Billing profiles" description="Manage the billing contact and currency for each customer."
        columns={["Customer", "Billing name", "Email", "Currency", "VAT number"]}
        create={available.length ? editor() : undefined} empty="No billing profiles yet."
        hint={!customers.length ? "Add an active customer before creating a billing profile." : undefined}
        rows={profiles.map(row => ({
            key: String(row.tenant_id), cells: [row.customer, row.billing_name, row.billing_email, row.currency, row.vat_number ?? "—"],
            actions: customers.some(c => c.value === String(row.tenant_id)) ? [editor(row)] : [],
        }))} />;
}
