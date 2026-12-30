import { listWorkspaces } from "../server/workspaces.service";

export async function Sales({ userId }: { userId: number }) {
    const workspaces = await listWorkspaces(userId);
    return (
        <section className="mx-auto max-w-5xl space-y-5">
            <h1 className="text-2xl font-semibold">Sales</h1>
            {workspaces.length === 0 && <p>No active workspaces.</p>}
            {workspaces.map(workspace => (
                <article key={workspace.id} className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                    <h2 className="font-semibold">{workspace.name}</h2>
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No sales data connected.</p>
                </article>
            ))}
        </section>
    );
}
