import Link from "next/link";
import type { ReactNode } from "react";
import type { managedWorkspaces } from "./service";

type Workspaces = Awaited<ReturnType<typeof managedWorkspaces>>;

export default function Management({ workspaces, workspace, section, children }: {
    workspaces: Workspaces; workspace: Workspaces[number]; section: "Users" | "Roles"; children: ReactNode;
}) {
    const base = "/admin/user-management";
    const path = section === "Roles" ? base + "/roles" : base;
    const tabs = { Users: base, Roles: base + "/roles" };
    const style = "rounded-lg border px-3 py-2 text-sm aria-current:bg-blue-600 aria-current:text-white";
    return (
        <div className="mx-auto max-w-6xl space-y-5">
            <h1 className="text-sm font-semibold text-slate-500">User Management</h1>
            {workspaces.length > 1 && <nav aria-label="Workspace" className="flex flex-wrap gap-2">
                {workspaces.map(row => <Link key={row.id} href={path + "?tenant=" + row.id}
                    aria-current={row.id === workspace.id ? "page" : undefined} className={style}>
                    {row.name}
                </Link>)}
            </nav>}
            <nav aria-label="User Management" className="flex gap-2">
                {Object.entries(tabs).map(([label, url]) => <Link key={label} href={url + "?tenant=" + workspace.id}
                    className={style} aria-current={section === label ? "page" : undefined}>{label}</Link>)}
            </nav>
            {children}
        </div>
    );
}
