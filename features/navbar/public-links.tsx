"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const links = [
    ["Home", "/"], ["Features", "/#features"], ["Pricing", "/pricing"], ["FAQ", "/#faq"],
];

export default function PublicLinks() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    if (pathname !== "/" && pathname !== "/pricing") return null;
    return (
        <nav aria-label="Main" className="order-last md:order-none">
            <button type="button" aria-label="Toggle navigation" className="p-1 md:hidden"
                aria-expanded={open} onClick={() => setOpen(!open)}>
                {open ? <X /> : <Menu />}
            </button>
            <div className={(open ? "flex" : "hidden") + " absolute inset-x-0 top-full flex-col gap-5 bg-white p-6 text-[15px] font-medium shadow-md md:static md:flex md:flex-row md:items-center md:gap-9 md:p-0 md:shadow-none dark:bg-slate-950"}>
                {links.map(([label, href]) => (
                    <Link key={href} href={href} onClick={() => setOpen(false)}
                        aria-current={pathname === href ? "page" : undefined}
                        className="text-slate-600 hover:text-blue-600 aria-current:text-blue-600 dark:text-slate-300 dark:aria-current:text-blue-400">
                        {label}
                    </Link>
                ))}
            </div>
        </nav>
    );
}
