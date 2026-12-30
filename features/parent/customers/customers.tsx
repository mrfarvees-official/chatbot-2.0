import { countryCodes } from "@/features/auth/schema";
import Records, { type Command } from "../shared/records";
import { listCustomers } from "./service";

const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countries = countryCodes.map(value => ({ value, label: regions.of(value) ?? value }))
    .sort((a, b) => a.label.localeCompare(b.label, "en"));

function editor(row?: Awaited<ReturnType<typeof listCustomers>>[number]): Command {
    return {
        label: row ? "Edit customer" : "Add customer", operation: "customer",
        values: row ? { id: String(row.id) } : {},
        fields: [
            { name: "name", label: "Organization name", initial: row?.name },
            { name: "email", label: "Contact email", type: "email", initial: row?.email },
            { name: "country", label: "Country or region", options: countries, initial: row?.country_code },
            { name: "status", label: "Status", options: [
                { value: "active", label: "Active" }, { value: "suspended", label: "Suspended" },
            ], initial: row?.status ?? "active" },
        ],
        note: row ? "Suspending a customer removes workspace access for its members." :
            "This creates an organization. Use Invites to add members.",
    };
}

export default async function Customers() {
    const customers = await listCustomers();
    return <Records title="Customers" description="Manage customer organizations and their contact details."
        columns={["Organization", "Contact", "Country", "Status"]} create={editor()}
        empty="No customers yet. Add an organization or wait for a workspace signup."
        rows={customers.map(row => ({
            key: String(row.id), status: row.status, href: "/admin/parent/customers/" + row.id,
            cells: [row.name, row.email, regions.of(row.country_code) ?? row.country_code, row.status],
            actions: ["active", "suspended"].includes(row.status) ? [editor(row)] : [],
        }))} />;
}
