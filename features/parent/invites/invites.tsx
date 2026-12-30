import Records from "../shared/records";
import { listInvites, listInviteRoles } from "./service";

export default async function Invites() {
    const [rows, roles] = await Promise.all([listInvites(), listInviteRoles()]);
    return <Records title="Invites" description="Share a private invitation with a customer workspace member."
        columns={["Email", "Customer", "Role", "Expires", "Status"]}
        create={roles.length ? {
            operation: "invite", label: "Create invite",
            note: "A new link replaces any pending invite for this address in the same workspace.",
            fields: [
                { name: "role", label: "Customer and role", options: roles.map(role => ({
                    value: String(role.id), label: [role.customer, role.email, role.name].join(" · "),
                })) },
                { name: "email", label: "Recipient email", type: "email" },
            ],
        } : undefined}
        hint={!roles.length ? "Invites require an active customer with an existing tenant role." : undefined}
        empty="No invitations yet."
        rows={rows.map(row => {
            const expiry = new Date(row.expires_at);
            const status = row.status;
            return {
                key: String(row.id), status,
                cells: [row.email, row.customer, row.role, expiry.toISOString().slice(0, 10), status],
                actions: status === "pending" ? [{ label: "Revoke invite", operation: "revoke",
                    values: { id: String(row.id) }, note: "Revoke the invitation for " + row.email + "?" }] : [],
            };
        })} />;
}
