import { Suspense, type ReactNode } from "react";
import { SectionLoading } from "@/features/auth/components/auth-loading";
import { requireParent } from "@/features/auth/server/guards";

async function ParentContent({ children }: { children: ReactNode }) {
    await requireParent();
    return children;
}

export default function ParentLayout({ children }: { children: ReactNode }) {
    return (
        <Suspense fallback={<SectionLoading message="Checking parent organization access…" />}>
            <ParentContent>{children}</ParentContent>
        </Suspense>
    );
}
