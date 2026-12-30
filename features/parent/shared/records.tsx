"use client";
import Link from "next/link";

import { useActionState, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import { manage } from "../actions";
import AuthLoading from "@/features/auth/components/auth-loading";

export type Field = {
    name: string;
    label: string;
    type?: "email" | "number" | "textarea";
    optional?: boolean;
    options?: { label: string; value: string }[];
    initial?: string;
    hint?: string;
};

export type Command = {
    label: string;
    operation: "plan" | "workspace" | "customer" | "billing" | "invite" | "subscribe" | "revoke" | "status";
    values?: Record<string, string>;
    fields?: Field[];
    note?: string;
};

export type Row = {
    key: string;
    cells: string[];
    status?: string;
    href?: string;
    actions?: Command[];
};

const control = "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-blue-500 dark:border-slate-600 dark:bg-slate-900 dark:text-white";
const primary = "flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60";

function Editor({ command, close }: { command: Command; close: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [result, action, pending] = useActionState(manage, {});
    useEffect(() => {
        const element = dialog.current!;
        element.showModal();
        return () => element.close();
    }, []);
    useEffect(() => {
        if (result.saved && !result.token) close();
    }, [result, close]);

    return (
        <dialog ref={dialog} aria-labelledby="editor-heading"
            onCancel={event => { event.preventDefault(); if (!pending) close(); }}
            className="m-auto max-h-[90dvh] w-[min(28rem,94vw)] rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/50 dark:bg-slate-900 dark:text-white">
            <header className="mb-5 flex items-center justify-between">
                <h2 id="editor-heading" className="text-xl font-semibold">{command.label}</h2>
                <button type="button" aria-label="Close" disabled={pending} onClick={close} className="cursor-pointer p-1"><X size={19} /></button>
            </header>
            {result.token ? (
                <div className="space-y-3 text-sm">
                    <p>Share this private link with the recipient. It expires in seven days and is shown once.</p>
                    <input readOnly aria-label="Invitation link" className={control + " w-full"}
                        onFocus={event => event.target.select()} value={location.origin + "/invite#" + result.token} />
                    <button className={primary} onClick={close}>Done</button>
                </div>
            ) : (
                <form action={action} className="space-y-4">
                    <input type="hidden" name="operation" value={command.operation} />
                    {command.note && <p className="text-sm">{command.note}</p>}
                    {Object.entries(command.values ?? {}).map(([key, value]) => (
                        <input key={key} type="hidden" name={key} value={value} />
                    ))}
                    {command.fields?.map(field => {
                        const attributes = {
                            name: field.name, required: !field.optional, defaultValue: field.initial ?? "",
                            className: control + " block w-full font-normal",
                        };
                        return (
                            <label key={field.name} className="block space-y-1 text-sm font-medium">
                                <span>{field.label}{field.optional && " (optional)"}</span>
                                {field.options ? (
                                    <select {...attributes}>
                                        <option value="">Select {field.label.toLowerCase()}</option>
                                        {field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
                                    </select>
                                ) : field.type === "textarea" ? <textarea {...attributes} /> :
                                    <input {...attributes} type={field.type ?? "text"} min={field.type === "number" ? 0 : undefined} step="0.0001" />}
                                {field.hint && <span className="text-xs font-normal text-slate-500 dark:text-slate-400">{field.hint}</span>}
                            </label>
                        );
                    })}
                    {result.error && <p role="alert" className="text-sm text-red-600 dark:text-red-400">{result.error}</p>}
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" disabled={pending} className="cursor-pointer text-sm" onClick={close}>Back</button>
                        <button disabled={pending} className={primary}>{command.label}</button>
                    </div>
                </form>
            )}
            {pending && <AuthLoading message={command.label + " · Saving changes…"} />}
        </dialog>
    );
}

export default function Records({ title, description, columns, rows, create, empty, hint }: {
    title: string; description: string; columns: string[]; rows: Row[]; create?: Command; empty: string; hint?: string;
}) {
    const [editor, setEditor] = useState<Command>();
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("");
    const [page, setPage] = useState(0);
    const statuses = [...new Set(rows.flatMap(row => row.status ? [row.status] : []))];
    const filtered = rows.filter(row => (!filter || row.status === filter) &&
        row.cells.join(" ").toLowerCase().includes(search.trim().toLowerCase()));
    const pages = Math.max(1, Math.ceil(filtered.length / 10));
    const current = Math.min(page, pages - 1);

    return (
        <section className="mx-auto max-w-6xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
                </div>
                {create && <button onClick={() => setEditor(create)} className={primary}><Plus size={16} />{create.label}</button>}
            </div>
            {hint && <p className="rounded-xl bg-blue-50 p-4 text-sm text-blue-900 dark:bg-blue-950 dark:text-blue-200">{hint}</p>}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap items-center gap-3 p-4">
                    <label className="relative flex min-w-0 flex-1 items-center">
                        <Search aria-hidden size={16} className="absolute left-3 text-slate-400" />
                        <input className={control + " w-full max-w-sm pl-9"} type="search"
                            aria-label={"Search " + title} placeholder={"Search " + title.toLowerCase()}
                            value={search} onChange={event => { setSearch(event.target.value); setPage(0); }} />
                    </label>
                    {statuses.length > 0 && <select aria-label="Filter by status" className={control}
                        value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}>
                        <option value="">All statuses</option>
                        {statuses.map(status => <option key={status}>{status}</option>)}
                    </select>}
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full whitespace-nowrap text-left text-sm">
                        <thead className="bg-slate-50 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            <tr>{[...columns, "Actions"].map(col => <th scope="col" className="px-5 py-3 font-medium" key={col}>{col}</th>)}</tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {filtered.slice(current * 10, current * 10 + 10).map(row => (
                                <tr key={row.key} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                                    {row.cells.map((value, index) => (
                                        <td key={columns[index]} className="px-5 py-4 first:font-medium">
                                            {value === row.status ? <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-medium capitalize text-slate-700 dark:bg-slate-700 dark:text-slate-200">{value}</span> : value}
                                        </td>
                                    ))}
                                    <td className="space-x-3 px-5 py-4">{row.href && <Link href={row.href} className="font-medium text-blue-700 hover:underline dark:text-blue-300">View</Link>}
                                        {row.actions?.map(item => (
                                        <button key={item.label} onClick={() => setEditor(item)}
                                            className="cursor-pointer font-medium text-blue-700 hover:underline dark:text-blue-300">{item.label}</button>
                                    ))}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {!filtered.length && <p className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">{rows.length ? "No matching records." : empty}</p>}
                <footer className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm dark:border-slate-700">
                    <span aria-live="polite">{filtered.length} results</span>
                    <div className="flex items-center gap-3">
                        <button aria-label="Previous page" disabled={!current} onClick={() => setPage(current - 1)} className="disabled:opacity-30"><ChevronLeft size={17} /></button>
                        {current + 1} / {pages}
                        <button aria-label="Next page" disabled={current + 1 >= pages} onClick={() => setPage(current + 1)} className="disabled:opacity-30"><ChevronRight size={17} /></button>
                    </div>
                </footer>
            </div>
            {editor && <Editor command={editor} close={() => setEditor(undefined)} />}
        </section>
    );
}

export function EditorButton({ command }: { command: Command }) {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button className={primary} onClick={() => setOpen(true)}>{command.label}</button>
            {open && <Editor command={command} close={() => setOpen(false)} />}
        </>
    );
}