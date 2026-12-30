import { requireAuth } from "@/features/auth/server/guards";
import { managedWorkspaces, workspaceRoles } from "@/features/roles/service";
import { optionResults } from "@/features/shared/options";

export async function GET(request: Request) {
    const { user } = await requireAuth();
    const tenant = new URL(request.url).searchParams.get("tenant");
    const workspace = (await managedWorkspaces(user.id)).find(row => String(row.id) === tenant);
    if (!workspace) return Response.json([], { status: 403 });
    const roles = await workspaceRoles(workspace.id);
    return optionResults(request, roles.filter(row => row.is_active && row.slug !== "tenant-owner")
        .map(row => ({ value: String(row.id), label: row.name })));
}
