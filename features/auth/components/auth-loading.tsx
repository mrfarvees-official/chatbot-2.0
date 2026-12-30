"use client";

import { Loader2 } from "lucide-react";

function blockInteraction(dialog: HTMLDialogElement) {
    dialog.showModal();
    return () => dialog.close();
}

function LoadingStatus({ message }: { message: string }) {
    return (
        <div role="status" className="flex flex-col items-center gap-3 px-6 text-center">
            <Loader2 aria-hidden className="h-8 w-8 animate-spin text-blue-500" />
            <p className="font-medium text-slate-900 dark:text-slate-100">{message}</p>
        </div>
    );
}

export function SectionLoading({ message }: { message: string }) {
    return (
        <div className="grid min-h-full flex-1 place-items-center py-10">
            <LoadingStatus message={message} />
        </div>
    );
}

export default function AuthLoading({ message }: { message: string }) {
    return (
        <dialog
            ref={blockInteraction}
            onCancel={event => event.preventDefault()}
            aria-label={message}
            className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-gray-50 dark:bg-slate-950 open:grid open:place-items-center backdrop:bg-gray-50 dark:backdrop:bg-slate-950"
        >
            <LoadingStatus message={message} />
        </dialog>
    );
}
