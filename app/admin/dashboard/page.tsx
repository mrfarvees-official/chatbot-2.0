import { Suspense } from "react";
import { SectionLoading } from "@/features/auth/components/auth-loading";
import { requireAuth, isParent } from "@/features/auth/server/guards";
import { Dashboard } from "@/features/workspaces/components/workspaces";
import { redirect } from "next/navigation";

async function Content() {
    const { user } = await requireAuth();
    if (await isParent()) {
        redirect("/admin/parent");
    }
    return <Dashboard user={user} />;
}

export default function DashboardPage() {
    return (
        <Suspense fallback={<SectionLoading message="Loading your workspaces…" />}>
            <Content />
        </Suspense>
    );
}
