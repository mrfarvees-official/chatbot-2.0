"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { 
    LayoutDashboard, 
    LayoutGrid,
    Layers,
    Repeat,
    CreditCard,
    Users,
    Mail,
} from "lucide-react";
import { MenuItem, NavItem } from "../types";

const userManagement: MenuItem = { name: "User Management", url: "/admin/user-management", icon: Users };

const tenantMenus: MenuItem[] = [
    { name: "All applications", url: "/admin/all", icon: LayoutGrid },
    { name: "Sales", url: "/admin/Sales", icon: LayoutDashboard },
    userManagement,
];

const parentMenus: MenuItem[] = [
    { name: "Overview", url: "/admin/parent", icon: LayoutDashboard },
    { name: "Plans", url: "/admin/parent/plans", icon: Layers },
    { name: "Subscriptions", url: "/admin/parent/subscriptions", icon: Repeat },
    { name: "Billing Profiles", url: "/admin/parent/billing-profiles", icon: CreditCard },
    { name: "Customers", url: "/admin/parent/customers", icon: Users },
    { name: "Invites", url: "/admin/parent/invites", icon: Mail },
    userManagement,
]

function Menu({ name, url, icon: Icon, isSelected, onSelect }: NavItem) {
    return (
        <motion.li
            onClick={onSelect}
            whileHover={{ x: 0 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className="relative"
        >
            {/* Gliding blue background pill */}
            {isSelected && (
                <motion.div
                    layoutId="active-sidebar-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-lg bg-blue-500 shadow-sm"
                />
            )}

            {/* Full-row clickable Link */}
            <Link
                href={url} aria-label={name} title={name} aria-current={isSelected ? "page" : undefined}
                className={`relative z-10 flex items-center gap-2.5 px-2 sm:px-4 py-2.5 rounded-lg font-semibold transition-colors duration-200 ${isSelected
                    ? "text-white"
                    : "text-gray-700 dark:text-slate-200 hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white"
                    }`}
            >
                <Icon
                    className="h-5 w-5"
                    strokeWidth={isSelected ? 2.5 : 2}
                />
                <span className="hidden sm:inline">{name}</span>
            </Link>
        </motion.li>
    );
}

export default function Sidebar({ parent }: { parent: boolean }) {
    const pathname = usePathname();
    return (
        <aside className="shrink-0 p-2 sm:min-w-56 border-r border-gray-200 dark:border-slate-700 shadow-sm">
            <p className="hidden px-4 py-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:block">{parent ? "Parent organization" : "My workspaces"}</p>
            <ul className="space-y-1">
                {(parent ? parentMenus : tenantMenus).map(item => (
                    <Menu
                        key={item.url}
                        {...item}
                        isSelected={pathname === item.url || (item.url !== "/admin/parent" && pathname.startsWith(item.url + "/"))}
                        onSelect={() => {}}
                    />
                ))}
            </ul>
        </aside>
    );
}
