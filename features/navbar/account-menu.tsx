"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { CircleUserRound, House, LayoutDashboard, Moon, Sun } from "lucide-react";
import LogoutButton from "@/features/auth/components/logout-button";
import type { AuthUser } from "@/features/auth/types";

function ThemeButton() {
    function toggleTheme() {
        const dark = document.documentElement.classList.toggle("dark");
        try {
            localStorage.setItem("theme", dark ? "dark" : "light");
        } catch {
            // The current page still honors the selection when storage is disabled.
        }
    }

    return (
        <button type="button" onClick={toggleTheme}
            className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-black/5 dark:hover:bg-white/10">
            <Moon size={20} aria-hidden className="dark:hidden" />
            <Sun size={20} aria-hidden className="hidden dark:block" />
            <span className="sr-only dark:hidden">Switch to dark mode</span>
            <span className="sr-only hidden dark:block">Switch to light mode</span>
        </button>
    );
}

export default function AccountMenu({ user }: { user: AuthUser }) {
    const [open, setOpen] = useState(false);
    const [failedImage, setFailedImage] = useState<string | null>(null);
    const container = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const panelId = useId();
    const avatar = user.avatarUrl;
    const name = [user.firstName, user.lastName].filter(Boolean).join(" ");

    useEffect(() => {
        if (!open) return;
        function dismiss(event: Event) {
            if (!container.current?.contains(event.target as Node)) setOpen(false);
        }
        document.addEventListener("pointerdown", dismiss);
        document.addEventListener("focusin", dismiss);
        return () => {
            document.removeEventListener("pointerdown", dismiss);
            document.removeEventListener("focusin", dismiss);
        };
    }, [open]);

    return (
        <div className="flex items-center gap-2">
            <ThemeButton />
            <div ref={container} className="relative" onKeyDown={event => {
                if (event.key === "Escape" && open) {
                    setOpen(false);
                    trigger.current?.focus();
                }
            }}>
                <button type="button" ref={trigger} aria-label="Profile"
                    aria-expanded={open} aria-controls={panelId}
                    onClick={() => setOpen(!open)}
                    className="grid size-10 cursor-pointer place-items-center overflow-hidden rounded-full bg-white text-black ring-1 ring-black/10 hover:ring-2 hover:ring-blue-600 dark:bg-slate-800 dark:text-emerald-300">
                    {avatar && avatar !== failedImage && /^(https?:\/\/|\/(?!\/))/i.test(avatar) ? (
                        <Image src={avatar} unoptimized width={40} height={40} alt=""
                            referrerPolicy="no-referrer" onError={() => setFailedImage(avatar)}
                            className="size-full object-cover" />
                    ) : <CircleUserRound aria-hidden size={25} />}
                </button>
                {open && (
                    <div id={panelId} className="absolute right-0 top-full z-60 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white p-1.5 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
                        <div className="mb-1 border-b border-slate-200 px-3 py-3 dark:border-slate-700">
                            <p className="truncate font-semibold">{name}</p>
                            <p className="truncate text-slate-600 dark:text-slate-400">{user.email}</p>
                        </div>
                        <Link href="/admin/dashboard" onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                            <LayoutDashboard size={17} aria-hidden /> Dashboard
                        </Link>
                        <Link href="/" onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                            <House size={17} aria-hidden /> Home
                        </Link>
                        <div className="mt-1 border-t border-slate-200 pt-1 dark:border-slate-700">
                            <LogoutButton />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
