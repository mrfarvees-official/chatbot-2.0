"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export type Option = { value: string; label: string };

type Props = {
    name: string;
    label: string;
    className: string;
    options?: Option[];
    endpoint?: string;
    initial?: string;
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    onSelect?: (value: string) => void;
    onBlur?: () => void;
    invalid?: boolean;
    describedBy?: string;
    empty?: string;
};

export default function SearchSelect({ name, label, className, options = [], endpoint, initial = "",
    required, disabled, placeholder, onSelect, onBlur, invalid, describedBy, empty = "No matches" }: Props) {
    const list = useId();
    const value = useRef<HTMLInputElement>(null);
    const [selected, setSelected] = useState(() => options.find(row => row.value === initial));
    const [query, setQuery] = useState("");
    const [open, setOpen] = useState(false);
    const [index, setIndex] = useState(-1);
    const [remote, setRemote] = useState<Option[]>([]);
    const [message, setMessage] = useState("");
    const term = query.trim().toLowerCase();
    const rows = endpoint ? remote : options.filter(row => row.label.toLowerCase().includes(term));

    useEffect(() => {
        if (!endpoint || !open) return;
        const controller = new AbortController();
        const timer = setTimeout(async () => {
            try {
                const url = new URL(endpoint, location.origin);
                url.searchParams.set("q", term);
                const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
                if (!response.ok || !response.headers.get("content-type")?.includes("application/json")) throw new Error();
                const results: Option[] = await response.json();
                if (controller.signal.aborted) return;
                setRemote(results);
                setMessage("");
            } catch {
                if (!controller.signal.aborted) setMessage("Could not load options. Type to retry.");
            }
        }, term ? 180 : 0);
        return () => { clearTimeout(timer); controller.abort(); };
    }, [endpoint, open, term]);

    function search(text: string) {
        if (endpoint && (!open || term !== text.trim().toLowerCase())) {
            setRemote([]);
            setMessage("Loading…");
        }
        setOpen(true);
        setIndex(-1);
        setQuery(text);
    }

    function choose(option?: Option) {
        setSelected(option);
        if (value.current) value.current.value = option?.value ?? "";
        onSelect?.(option?.value ?? "");
        setOpen(false);
        setQuery("");
    }

    return (
        <div className="relative min-w-0">
            <input ref={value} type="hidden" name={name} defaultValue={selected?.value ?? ""} disabled={disabled} />
            <input id={name} role="combobox" aria-label={label} aria-expanded={open} aria-controls={list}
                aria-autocomplete="list" aria-invalid={invalid} aria-describedby={describedBy}
                aria-activedescendant={open && rows[index] ? list + index : undefined}
                className={className + " pr-9"} autoComplete="off" disabled={disabled}
                placeholder={disabled ? "Select customer first" : placeholder ?? "Search " + label.toLowerCase()}
                value={open ? query : selected?.label ?? ""} required={required && !selected}
                onFocus={() => search("")} onClick={() => { if (!open) search(""); }}
                onChange={event => {
                    if (selected) choose();
                    search(event.target.value);
                }}
                onBlur={() => { setOpen(false); setQuery(""); onBlur?.(); }}
                onKeyDown={event => {
                    if (event.key === "Escape" && open) {
                        event.preventDefault();
                        event.stopPropagation();
                        setOpen(false);
                    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                        event.preventDefault();
                        if (!open) search("");
                        const next = event.key === "ArrowDown" ? Math.min(index + 1, rows.length - 1)
                            : index <= 0 ? rows.length - 1 : index - 1;
                        setIndex(next);
                        document.getElementById(list + next)?.scrollIntoView({ block: "nearest" });
                    } else if (event.key === "Enter" && open) {
                        event.preventDefault();
                        if (rows[index] || rows.length === 1) choose(rows[index] ?? rows[0]);
                    }
                }} />
            <ChevronDown aria-hidden size={16} className="pointer-events-none absolute right-3 top-3 text-slate-400" />
            {open && <div id={list} role="listbox" aria-label={label}
                className="absolute left-0 top-full z-20 mt-1 w-full max-h-48 overflow-auto rounded-lg border bg-white p-1 text-sm shadow-md dark:bg-slate-900">
                {!rows.length && <p role="status" className="px-3 py-2">{message || empty}</p>}
                {rows.map((row, i) => (
                    <div key={row.value} id={list + i} role="option" aria-selected={selected?.value === row.value}
                        className={"cursor-pointer rounded-md px-3 py-2 text-left font-normal aria-selected:font-semibold " +
                            (i === index ? "bg-blue-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")}
                        onMouseDown={event => event.preventDefault()} onClick={() => choose(row)}>
                        {row.label}
                    </div>
                ))}
            </div>}
        </div>
    );
}
