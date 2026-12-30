import Overview from "@/features/parent/overview/overview";
import Plans from "@/features/parent/plans/plans";
import Subscriptions from "@/features/parent/subscriptions/subscriptions";
import CustomerDetails from "@/features/parent/customers/details";
import Customers from "@/features/parent/customers/customers";
import BillingProfiles from "@/features/parent/billing-profiles/billing-profiles";
import Invites from "@/features/parent/invites/invites";

import { Suspense } from "react";
import { notFound } from "next/navigation";
import { SectionLoading } from "@/features/auth/components/auth-loading";
import { requireParent } from "@/features/auth/server/guards";

type Props = Pick<PageProps<"/admin/parent/[[...section]]">, "params">;

const sections = {
    plans: Plans,
    subscriptions: Subscriptions,
    "billing-profiles": BillingProfiles,
    customers: Customers,
    invites: Invites,
};

async function ParentSection({ params }: Props) {
    await requireParent();
    const { section } = await params;
    if (!section) return <Overview />;
    if (section.length === 2 && section[0] === "customers") return <CustomerDetails customerId={section[1]} />;
    if (section.length !== 1 || !Object.hasOwn(sections, section[0])) notFound();
    const Section = sections[section[0] as keyof typeof sections];
    return <Section />;
}

export default function ParentPage({ params }: Props) {
    return (
        <Suspense fallback={<SectionLoading message="Loading parent organization…" />}>
            <ParentSection params={params} />
        </Suspense>
    );
}
