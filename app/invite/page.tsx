import { Suspense } from "react";
import AuthLoading from "@/features/auth/components/auth-loading";
import { requireAuth } from "@/features/auth/server/guards";
import AcceptInvite from "@/features/parent/invites/accept-invite";

async function Invitation() {
    const { user } = await requireAuth();
    return <AcceptInvite email={user.email} />;
}

export default function InvitePage() {
    return (
        <Suspense fallback={<AuthLoading message="Checking your invitation account…" />}>
            <Invitation />
        </Suspense>
    );
}
