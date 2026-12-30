import Management from "@/features/roles/management";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireAuth } from "@/features/auth/server/guards";
import { SectionLoading } from "@/features/auth/components/auth-loading";
import Records, { type Command } from "@/features/parent/shared/records";
import { managedWorkspaces, workspaceRoles } from "@/features/roles/service";

type Props = { searchParams: Promise<{ tenant?: string }> };
type Role = Awaited<ReturnType<typeof workspaceRoles>>[number];

function editor(tenant: number, role?: Role): Command {
    return {
        operation: "role", label: role ? "Edit role" : "Add role",
        values: { tenant: String(tenant), ...(role ? { id: String(role.id) } : {}) },
        fields: [
            { name: "name", label: "Role name", initial: role?.name },
            { name: "description", label: "Description", type: "textarea", optional: true, initial: role?.description ?? "" },
            { name: "status", label: "Status", initial: role && !role.is_active ? "inactive" : "active",
                options: [{ label: "Active", value: "active" }, { label: "Inactive", value: "inactive" }] },
        ],
        note: "Inactive roles are unavailable for invitations, including pending invitations.",
    };
}

async function Roles({ searchParams }: Props) {
    const { user } = await requireAuth();
    const workspaces = await managedWorkspaces(user.id);
    if (!workspaces.length) return <p>Only workspace owners and administrators can manage roles.</p>;
    const { tenant } = await searchParams;
    const workspace = tenant ? workspaces.find(row => String(row.id) === tenant) : workspaces[0];
    if (!workspace) notFound();
    const roles = await workspaceRoles(workspace.id);
    return (
        <Management workspaces={workspaces} workspace={workspace} section="Roles">
            <Records key={workspace.id} title="Role Manager" description={workspace.name}
                columns={["Role", "Description", "Type", "Status"]} create={editor(workspace.id)}
                empty="No roles yet." rows={roles.map(role => {
                    const status = role.is_active ? "active" : "inactive";
                    return {
                        key: String(role.id), status,
                        cells: [role.name, role.description || "—", role.is_protected ? "Built-in" : "Custom", status],
                        actions: role.is_protected ? [] : [editor(workspace.id, role)],
                    };
                })} />
        </Management>
    );
}

export default function Page(props: Props) {
    return <Suspense fallback={<SectionLoading message="Loading workspace roles…" />}><Roles {...props} /></Suspense>;
}
