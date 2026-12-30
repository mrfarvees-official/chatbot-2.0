import { requireParent } from "@/features/auth/server/guards";
import { optionResults } from "@/features/shared/options";
import { listInviteRoles } from "@/features/parent/invites/service";
import { id } from "@/features/parent/shared/server";

export async function GET(request: Request) {
    await requireParent();
    const tenant = id.safeParse(new URL(request.url).searchParams.get("tenant"));
    if (!tenant.success) return Response.json([], { status: 400 });
    const roles = await listInviteRoles(tenant.data);
    return optionResults(request, roles.map(row => ({ value: String(row.id), label: row.name })));
}
