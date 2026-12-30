import { Suspense } from "react";
import AuthLoading from "@/features/auth/components/auth-loading";
import RegistrationForm from "@/features/auth/components/registration-form";
type Props = { searchParams: Promise<{ plan?: string }> };

async function Signup({ searchParams }: Props) {
    const { plan } = await searchParams;
    return (
        <div className="space-y-6">

            <h1 className="text-2xl font-semibold">
                Create an account
            </h1>

            <RegistrationForm initialPlan={plan === "trial" ? "trial" : "free"} />

        </div>
    );
}

export default function SignupPage(props: Props) {
    return (
        <Suspense fallback={<AuthLoading message="Loading signup…" />}>
            <Signup {...props} />
        </Suspense>
    );
}
