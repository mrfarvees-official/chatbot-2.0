import Records, { type Command } from "../shared/records";
import { listCustomers } from "./service";

const regions = new Intl.DisplayNames(["en"], { type: "region" });

function editor(row: Awaited<ReturnType<typeof listCustomers>>[number]): Command {
    return {
        label: "Edit customer", operation: "customer",
        values: { id: String(row.id) },
        fields: [
            { name: "name", label: "Organization name", initial: row.name },
            { name: "email", label: "Contact email", type: "email", initial: row.email },
            { name: "country", label: "Country or region", endpoint: "/api/countries", initial: row.country_code,
                options: [{ value: row.country_code, label: regions.of(row.country_code) ?? row.country_code }] },
            { name: "status", label: "Status", options: [
                { value: "active", label: "Active" }, { value: "suspended", label: "Suspended" },
            ], initial: row.status ?? "active" },
        ],
        note: "Changing the contact email revokes pending owner links.",
    };
}

function actions(row: Awaited<ReturnType<typeof listCustomers>>[number]): Command[] {
    if (row.status === "suspended") return [editor(row)];
    if (row.status !== "active") return [];
    return [editor(row), {
        label: "Invite contact", operation: "invite", values: { tenant: String(row.id) },
        note: "Invite " + row.email + " to " + row.name + ".",
        fields: [{ name: "role", label: "Role", endpoint: "/api/parent/invite-roles?tenant=" + row.id }],
    }];
}

export default async function Customers() {
    const customers = await listCustomers();
    return <Records title="Customers" description="Manage customer organizations and their contact details."
        columns={["Organization", "Contact", "Country", "Status"]}
        empty="Customers appear after signup. Use Invites to share a registration link."
        rows={customers.map(row => ({
            key: String(row.id), status: row.status, href: "/admin/parent/customers/" + row.id,
            cells: [row.name, row.email, regions.of(row.country_code) ?? row.country_code, row.status],
            actions: actions(row),
        }))} />;
}
