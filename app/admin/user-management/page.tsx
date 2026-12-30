import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAuth } from "@/features/auth/server/guards";
import { SectionLoading } from "@/features/auth/components/auth-loading";
import Records, { type Command } from "@/features/parent/shared/records";
import Management from "@/features/roles/management";
import { managedWorkspaces } from "@/features/roles/service";
import { workspaceUsers } from "@/features/roles/users";
import { PARENT_TENANT_SLUG } from "@/lib/tenant";

type Props = { searchParams: Promise<{ tenant?: string }> };

async function Users({ searchParams }: Props) {
    const { user } = await requireAuth();
    const workspaces = await managedWorkspaces(user.id);
    if (!workspaces.length) return <p>Only workspace owners and administrators can manage users.</p>;
    const { tenant } = await searchParams;
    const workspace = tenant ? workspaces.find(row => String(row.id) === tenant) : workspaces[0];
    if (!workspace) notFound();
    const parent = workspace.slug === PARENT_TENANT_SLUG;
    const members = await workspaceUsers(workspace.id, user.id);
    const values = { tenant: String(workspace.id) };
    const create: Command = {
        operation: "inviteUser", label: "Invite user", values,
        note: "Share the private invitation link with the new user after saving.",
        fields: [
            { name: "email", label: "User email", type: "email" },
            { name: "role", label: "Role", endpoint: "/api/user-management/roles?tenant=" + workspace.id },
        ],
    };
    return (
        <Management workspaces={workspaces} workspace={workspace} section="Users">
            <Records key={workspace.id} title={parent ? "Parent users" : "Tenant users"} description={workspace.name}
                columns={["Name", "Email", "Roles", "Status"]} create={parent && !workspace.is_owner ? undefined : create}
                empty="No workspace users yet." rows={members.map(member => {
                    const suspended = member.status === "suspended";
                    const label = suspended ? "Restore access" : "Suspend access";
                    return {
                        key: String(member.id), status: member.status,
                        cells: [[member.first_name, member.last_name].filter(Boolean).join(" "), member.email,
                            member.is_owner && !parent ? "Tenant Owner" : member.roles || "—", member.status],
                        actions: member.editable && ["active", "suspended"].includes(member.status) ? [{
                            operation: "membership", label,
                            values: { ...values, id: String(member.id), status: suspended ? "active" : "suspended" },
                            note: label + " for " + member.email + " in " + workspace.name + "?",
                        }] : [],
                    };
                })} />
        </Management>
    );
}

export default function Page(props: Props) {
    return <Suspense fallback={<SectionLoading message="Loading workspace users…" />}><Users {...props} /></Suspense>;
}
