import RegistrationForm from "@/features/auth/components/registration-form";
import { countryCodes } from "@/features/auth/schema";

// Browser and server ICU versions can use different names for the same region.
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countries = countryCodes.map(code => ({ code, name: regions.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));

export default function SignupPage() {
    return (
        <div className="space-y-6">

            <h1 className="text-2xl font-semibold">
                Create an account
            </h1>

            <RegistrationForm countries={countries} />

        </div>
    );
}
