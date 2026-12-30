"use client";

import { useActionState, useState } from "react";
import SearchSelect from "@/features/shared/search-select";
import { upgrade } from "../server/upgrade";

export default function Upgrade({ tenant }: { tenant: number }) {
    const [open, setOpen] = useState(false);
    const [error, action, pending] = useActionState(upgrade, "");
    return (
        <div className="mt-3 text-sm">
            <button type="button" aria-expanded={open} disabled={pending} onClick={() => setOpen(!open)}
                className="cursor-pointer font-semibold text-blue-700 dark:text-blue-300">
                {open ? "Close plans" : "Upgrade plan"}
            </button>
            {open && <form action={action} className="mt-3 space-y-3">
                <input type="hidden" name="tenant" value={tenant} />
                <SearchSelect name={"price-" + tenant} label="Upgrade plan" required
                    empty="No matching upgrade plans. Ask your provider about availability."
                    endpoint="/api/user-management/prices" className="w-full rounded-lg border px-3 py-2" />
                <p>Upgrading starts your new plan immediately. Billing is handled manually.</p>
                {error && <p role="alert" className="text-red-600">{error}</p>}
                <button disabled={pending} className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white disabled:opacity-60">
                    {pending ? "Upgrading…" : "Confirm upgrade"}
                </button>
            </form>}
        </div>
    );
}
