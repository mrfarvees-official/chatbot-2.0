import AuthForm from "@/features/auth/components/auth-form";

export default function LoginPage() {
    return (
        <div className="space-y-6">

            <h1 className="text-2xl font-semibold">
                Welcome back
            </h1>

            <AuthForm />

        </div>
    );
}
