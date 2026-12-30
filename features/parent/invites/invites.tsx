import Records from "../shared/records";
import { signupInvites } from "./signup";
import { listInvites } from "./service";

export default async function Invites() {
    const [rows, links] = await Promise.all([listInvites(), signupInvites()]);
    return <Records title="Invites" description="Invite a new customer to register as Tenant Owner."
        columns={["Email", "Customer", "Role", "Expires", "Status"]}
        create={{
            operation: "signupInvite", label: "Invite customer",
            note: "The recipient enters their organization details and chooses Free or a seven-day trial at signup.",
            fields: [{ name: "email", label: "Tenant owner email", type: "email" }],
        }}
        empty="No invitations yet."
        rows={[...links, ...rows.map(row => {
            const expiry = new Date(row.expires_at);
            const status = row.status;
            return {
                key: "member-" + row.id, status,
                cells: [row.email, row.customer, row.role, expiry.toISOString().slice(0, 10), status],
                actions: status === "pending" ? [{ label: "Revoke invite", operation: "revoke" as const,
                    values: { id: String(row.id) }, note: "Revoke the invitation for " + row.email + "?" }] : [],
            };
        })]} />;
}
