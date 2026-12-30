import { Suspense } from "react";
import { SectionLoading } from "@/features/auth/components/auth-loading";
import { requireAuth, isParent } from "@/features/auth/server/guards";
import { Applications } from "@/features/workspaces/components/workspaces";
import { redirect } from "next/navigation";

async function Content() {
    const { user } = await requireAuth();
    if (await isParent()) {
        redirect("/admin/parent");
    }
    return <Applications userId={user.id} />;
}

export default function ApplicationsPage() {
    return (
        <Suspense fallback={<SectionLoading message="Loading your applications…" />}>
            <Content />
        </Suspense>
    );
}
