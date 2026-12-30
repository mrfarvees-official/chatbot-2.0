import { Pricing, PublicFooter, Questions } from "@/features/home/pricing";

export const metadata = { title: "Plans and pricing | " + (process.env.NEXT_PUBLIC_APP ?? "DataBridge") };

export default function PricingPage() {
    return (
        <main className="font-sans text-slate-950 dark:text-white">
            <h1 className="sr-only">Plans and pricing</h1>
            <Pricing />
            <Questions />
            <PublicFooter />
        </main>
    );
}
