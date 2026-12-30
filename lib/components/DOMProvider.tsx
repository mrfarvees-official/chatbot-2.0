"use client";

import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useRouter as usePagesRouter } from "next/compat/router";
import { dom, type DomController } from "../dom";

type Props = { controller?: DomController; children: ReactNode };

function AppBridge({ controller }: { controller: DomController }) {
    const router = useRouter();
    const pathname = usePathname();
    useEffect(() => controller.bindRouter(router), [controller, router]);
    useEffect(() => {
        if (pathname !== null) controller.routeChanged(pathname);
    }, [controller, pathname]);
    return null;
}

export function DOMProvider({ children, controller = dom }: Props) {
    const pages = usePagesRouter();
    const events = pages?.events;
    const current = useRef(pages);
    useEffect(() => { current.current = pages; }, [pages]);
    useEffect(() => {
        if (!events) return;
        const detach = controller.bindRouter({
            push: url => current.current?.push(url),
            replace: url => current.current?.replace(url),
        });
        const changed = (url: string) => controller.routeChanged(url);
        changed(window.location.pathname + window.location.search + window.location.hash);
        events.on("routeChangeComplete", changed);
        events.on("hashChangeComplete", changed);
        return () => {
            events.off("routeChangeComplete", changed);
            events.off("hashChangeComplete", changed);
            detach();
        };
    }, [controller, events]);

    return (
        <>
            {!pages && <Suspense fallback={null}><AppBridge controller={controller} /></Suspense>}
            {children}
        </>
    );
}

export default DOMProvider;
