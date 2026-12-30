import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireAuth, isParent } from "@/features/auth/server/guards";
import { SectionLoading } from "@/features/auth/components/auth-loading";
import { Sales } from "@/features/workspaces/components/sales";

async function SalesContent() {
    const { user } = await requireAuth();
    if (await isParent()) redirect("/admin/parent");
    return <Sales userId={user.id} />;
}

export default function SalesPage() {
    return <Suspense fallback={<SectionLoading message="Loading your sales workspaces…" />}><SalesContent /></Suspense>;
}
