export type ActionName = "scroll" | "highlight" | "guide" | "focus" | "fill" | "click" | "wait";
type Callback<T extends unknown[]> = (...args: T) => void | Promise<void>;
export interface Hooks {
    onElementFound?: Callback<[HTMLElement, string]>;
    onElementNotFound?: Callback<[string]>;
    onBeforeAction?: Callback<[ActionName, HTMLElement]>;
    onAfterAction?: Callback<[ActionName, HTMLElement]>;
}
export interface FindOptions extends Hooks {
    prefix?: string;
    timeout?: number;
    signal?: AbortSignal;
}
export interface DomConfig extends Omit<FindOptions, "signal"> {
    onDomMutation?: (records: MutationRecord[]) => void;
    onRouteChange?: (url: string) => void;
}
export interface GuideOptions extends Hooks {
    title: string;
    description: string;
    position?: "top" | "bottom" | "left" | "right";
    nextLabel?: string;
    skipLabel?: string;
    onNext?: Callback<[]>;
    onSkip?: Callback<[]>;
}
export interface HighlightOptions extends Hooks {
    duration?: number;
    color?: string;
    padding?: number;
}
type Router = { push(url: string): unknown; replace(url: string): unknown };
type Cleanup = () => void;

function browser() {
    return typeof window !== "undefined" && typeof document !== "undefined";
}

function milliseconds(value: number) {
    if (!Number.isFinite(value) || value < 0 || value > 2147483647) {
        throw new RangeError("Invalid delay in milliseconds.");
    }
    return value;
}

function read(identifier: string, prefix: string) {
    const id = identifier.startsWith(prefix + "-") ? identifier.slice(prefix.length + 1) : identifier;
    if (!id) throw new TypeError("Empty DOM hook identifier.");
    const escape = window.CSS?.escape ?? ((value: string) =>
        Array.from(value, char => "\\" + char.codePointAt(0)!.toString(16) + " ").join(""));
    return document.querySelector<HTMLElement>("[" + escape(prefix + "-" + id) + "]")
        ?? document.querySelector<HTMLElement>("[data-" + escape(prefix) + "=" + escape(id) + "]")
        ?? document.getElementById(id)
        ?? (id === identifier ? null : document.getElementById(identifier));
}

function resolveTarget(identifier: string, prefix: string, timeout: number, signal: AbortSignal) {
    const existing = read(identifier, prefix);
    if (existing) return Promise.resolve(existing);
    return new Promise<HTMLElement | null>((resolve, reject) => {
        const observer = new window.MutationObserver(() => {
            const match = read(identifier, prefix);
            if (match) finish(match);
        });
        function clean() {
            clearTimeout(timer);
            observer.disconnect();
            signal.removeEventListener("abort", cancel);
        }
        function finish(target: HTMLElement | null) {
            clean();
            resolve(target);
        }
        function cancel() {
            clean();
            reject(signal.reason);
        }
        const timer = setTimeout(() => finish(null), timeout);
        signal.addEventListener("abort", cancel, { once: true });
        observer.observe(document.body ?? document.documentElement, {
            subtree: true, childList: true, attributes: true,
        });
    });
}

function delay(ms: number, signal: AbortSignal) {
    return new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => {
            signal.removeEventListener("abort", cancel);
            resolve();
        }, milliseconds(ms));
        function cancel() {
            clearTimeout(timer);
            reject(signal.reason);
        }
        signal.addEventListener("abort", cancel, { once: true });
    });
}

async function scrollTarget(el: HTMLElement, options: ScrollIntoViewOptions, signal: AbortSignal) {
    const behavior = options.behavior ?? "smooth";
    let previous = el.getBoundingClientRect();
    el.scrollIntoView({ block: "center", inline: "nearest", ...options, behavior });
    if (behavior === "instant") return;

    // Nested scroll containers may settle separately. Bound the wait for animated targets.
    let stable = 0;
    for (let sample = 0; sample < 60 && stable < 2 && el.isConnected; sample++) {
        await delay(50, signal);
        const current = el.getBoundingClientRect();
        stable = previous.left === current.left && previous.top === current.top ? stable + 1 : 0;
        previous = current;
    }
}

function fill(el: HTMLElement, value: string | (() => string)) {
    const prototype = el instanceof window.HTMLInputElement ? window.HTMLInputElement.prototype
        : el instanceof window.HTMLTextAreaElement ? window.HTMLTextAreaElement.prototype
        : el instanceof window.HTMLSelectElement ? window.HTMLSelectElement.prototype : null;
    const setter = prototype && Object.getOwnPropertyDescriptor(prototype, "value")?.set;
    if (!setter) throw new TypeError("fill() requires an input, textarea or select.");
    setter.call(el, typeof value === "function" ? value() : value);
    for (const type of ["input", "change"]) {
        el.dispatchEvent(new window.Event(type, { bubbles: true, composed: true }));
    }
}

function track(el: HTMLElement, layer: HTMLElement, position: () => void, removed: Cleanup) {
    let frame = 0;
    const update = () => {
        if (!el.isConnected || !layer.isConnected) return removed();
        if (!frame) frame = window.requestAnimationFrame(() => {
            frame = 0;
            position();
        });
    };
    const resize = window.ResizeObserver ? new window.ResizeObserver(update) : null;
    const mutations = new window.MutationObserver(update);
    const clean = () => {
        resize?.disconnect();
        mutations.disconnect();
        window.removeEventListener("resize", update);
        window.removeEventListener("scroll", update, true);
        window.cancelAnimationFrame(frame);
        layer.remove();
    };
    try {
        document.body.append(layer);
        resize?.observe(el);
        resize?.observe(layer);
        mutations.observe(document.body, { subtree: true, childList: true });
        window.addEventListener("resize", update);
        window.addEventListener("scroll", update, true);
        position();
        return clean;
    } catch (error) {
        clean();
        throw error;
    }
}

function spotlight(el: HTMLElement, options: HighlightOptions, signal: AbortSignal, onEnd: Cleanup) {
    const duration = milliseconds(options.duration ?? 1500);
    const pad = options.padding ?? 6;
    if (!Number.isFinite(pad) || pad < 0) throw new RangeError("Invalid highlight padding.");
    const ring = document.createElement("div");
    ring.setAttribute("aria-hidden", "true");
    ring.style.cssText = "position:fixed;pointer-events:none;z-index:2147483646;border-radius:10px;box-shadow:0 0 0 150vmax rgb(0 0 0 / 50%);outline:3px solid";
    ring.style.outlineColor = options.color ?? "#38bdf8";
    const clean = track(el, ring, () => {
        const rect = el.getBoundingClientRect();
        Object.assign(ring.style, {
            left: rect.left - pad + "px", top: rect.top - pad + "px",
            width: rect.width + 2 * pad + "px", height: rect.height + 2 * pad + "px",
        });
    }, stop);
    const timer = setTimeout(stop, duration);
    function stop() {
        clearTimeout(timer);
        signal.removeEventListener("abort", stop);
        clean();
        onEnd();
    }
    signal.addEventListener("abort", stop, { once: true });
    return stop;
}

function place(el: HTMLElement, panel: HTMLElement, preferred: GuideOptions["position"] = "bottom") {
    const { left, top, right, bottom, width, height } = el.getBoundingClientRect();
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const x = left + (width - w) / 2, y = top + (height - h) / 2;
    const maxX = window.innerWidth - w - 12, maxY = window.innerHeight - h - 12;
    const choices = {
        top: [x, top - h - 16], bottom: [x, bottom + 16],
        left: [left - w - 16, y], right: [right + 16, y],
    };
    const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
    const sides = [preferred, opposite[preferred], "bottom", "top", "right", "left"] as const;
    const side = sides.find(key => {
        const [a, b] = choices[key];
        return key === "top" || key === "bottom" ? b >= 12 && b <= maxY : a >= 12 && a <= maxX;
    }) ?? preferred;
    const [a, b] = choices[side];
    panel.style.left = Math.max(12, Math.min(a, maxX)) + "px";
    panel.style.top = Math.max(12, Math.min(b, maxY)) + "px";
}

let sequence = 0;

function guide(el: HTMLElement, options: GuideOptions, signal: AbortSignal) {
    return new Promise<"next" | "skip">((resolve, reject) => {
        const previous = document.activeElement;
        const panel = document.createElement("section");
        panel.setAttribute("role", "dialog");
        panel.setAttribute("aria-label", options.title);
        panel.style.cssText = "position:fixed;z-index:2147483647;box-sizing:border-box;width:min(340px,calc(100vw - 24px));max-height:calc(100dvh - 24px);overflow:auto;padding:20px;border-radius:14px;background:white;color:#172033;box-shadow:0 10px 42px #0004;font:15px/1.5 system-ui;overflow-wrap:anywhere";
        const title = document.createElement("h2");
        title.textContent = options.title;
        title.style.cssText = "font-size:18px;font-weight:600;margin:0";
        const description = document.createElement("p");
        description.textContent = options.description;
        description.style.margin = "8px 0 18px";
        description.id = "dom-guide-description-" + ++sequence;
        panel.setAttribute("aria-describedby", description.id);
        const buttons = document.createElement("div");
        buttons.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end";
        const skip = document.createElement("button");
        const next = document.createElement("button");
        for (const button of [skip, next]) {
            button.type = "button";
            button.style.cssText = "cursor:pointer;padding:8px 15px;border-radius:8px;max-width:100%;background:#eef2ff;color:#1e293b";
        }
        next.style.background = "#1d4ed8";
        next.style.color = "white";
        next.textContent = options.nextLabel ?? "Next";
        skip.textContent = options.skipLabel ?? "Skip";
        buttons.append(skip, next);
        panel.append(title, description, buttons);
        const clean = track(el, panel, () => place(el, panel, options.position), cancel);
        function finish() {
            signal.removeEventListener("abort", cancel);
            document.removeEventListener("keydown", escape);
            skip.onclick = next.onclick = null;
            const restore = panel.contains(document.activeElement);
            clean();
            if (restore && previous instanceof window.HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
        }
        function cancel() {
            finish();
            reject(signal.reason ?? new DOMException("Guide target removed", "AbortError"));
        }
        function choose(choice: "next" | "skip") {
            finish();
            resolve(choice);
        }
        function escape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                event.preventDefault();
                choose("skip");
            }
        }
        next.onclick = () => choose("next");
        skip.onclick = () => choose("skip");
        document.addEventListener("keydown", escape);
        signal.addEventListener("abort", cancel, { once: true });
        next.focus({ preventScroll: true });
    });
}


export interface ElementChain extends PromiseLike<void> {
    scroll(options?: ScrollIntoViewOptions & Hooks): ElementChain;
    highlight(options?: HighlightOptions): ElementChain;
    guide(options: GuideOptions): ElementChain;
    focus(hooks?: Hooks): ElementChain;
    fill(value: string | (() => string), hooks?: Hooks): ElementChain;
    click(hooks?: Hooks): ElementChain;
    wait(ms: number, hooks?: Hooks): ElementChain;
    destroy(): void;
    catch: Promise<void>["catch"];
    finally: Promise<void>["finally"];
}

export class ElementNotFoundError extends Error {
    constructor(readonly identifier: string) {
        super("Timed out waiting for DOM target: " + identifier);
        this.name = "ElementNotFoundError";
    }
}

function checkPrefix(prefix: string) {
    if (!/^[a-z][a-z0-9_-]*$/i.test(prefix)) throw new TypeError("Invalid DOM hook prefix.");
    return prefix;
}

export function DomInteraction(config: DomConfig = {}) {
    const prefix = checkPrefix(config.prefix ?? "dom-hook");
    const active = new Set<Cleanup>();
    const layers = new Set<Cleanup>();
    const tags = new Set<Cleanup>();
    let router: Router | undefined;
    let lastUrl: string | undefined;
    let dismissGuide: Cleanup | undefined;

    function clearLayers() {
        dismissGuide?.();
        for (const remove of layers) remove();
    }

    function destroy() {
        for (const cancel of active) cancel();
        clearLayers();
        for (const untag of tags) untag();
    }

    function find(identifier: string, options: FindOptions = {}): ElementChain {
        if (!identifier.trim()) throw new TypeError("Provide a DOM hook identifier.");
        const attr = checkPrefix(options.prefix ?? prefix);
        const timeout = milliseconds(options.timeout ?? config.timeout ?? 8000);
        const controller = new AbortController();
        const { signal } = controller;
        const cancel = () => controller.abort();
        const scopes = [config, options];
        let element: HTMLElement | undefined;
        let skipped = false;
        let highlight: Cleanup | undefined;
        let observer: MutationObserver | undefined;
        let queue = Promise.resolve();

        function highlightEnded() {
            highlight = undefined;
            layers.delete(stopHighlight);
            if (!active.has(cancel)) options.signal?.removeEventListener("abort", cancel);
        }

        function stopHighlight() {
            highlight?.();
        }

        function release() {
            active.delete(cancel);
            observer?.disconnect();
            observer = undefined;
            if (!highlight) options.signal?.removeEventListener("abort", cancel);
        }

        async function resolve(hooks?: Hooks) {
            signal.throwIfAborted();
            if (!element?.isConnected) {
                const found = await resolveTarget(identifier, attr, timeout, signal);
                signal.throwIfAborted();
                if (!found) {
                    for (const scope of [...scopes, hooks]) await scope?.onElementNotFound?.(identifier);
                    throw new ElementNotFoundError(identifier);
                }
                element = found;
                for (const scope of scopes) await scope.onElementFound?.(found, identifier);
            }
            await hooks?.onElementFound?.(element, identifier);
            return element;
        }

        function enqueue(run: () => Promise<void>) {
            if (!browser() || signal.aborted || skipped) return chain;
            if (!active.has(cancel)) {
                active.add(cancel);
                options.signal?.addEventListener("abort", cancel, { once: true });
                if (options.signal?.aborted) cancel();
                if (config.onDomMutation) {
                    observer = new window.MutationObserver(config.onDomMutation);
                    observer.observe(document.body ?? document.documentElement, {
                        attributes: true, childList: true, subtree: true, characterData: true,
                    });
                }
            }
            const current = queue.then(async () => {
                if (!skipped && !signal.aborted) await run();
            }).catch(error => {
                stopHighlight();
                if (!signal.aborted) throw error;
            });
            queue = current;
            const done = () => { if (queue === current) release(); };
            void current.then(done, done);
            return chain;
        }

        function action(name: ActionName, hooks: Hooks | undefined, run: (el: HTMLElement) => unknown) {
            return enqueue(async () => {
                const el = await resolve(hooks);
                for (const scope of [...scopes, hooks]) {
                    signal.throwIfAborted();
                    await scope?.onBeforeAction?.(name, el);
                }
                signal.throwIfAborted();
                if (!el.isConnected) throw new DOMException("Action target detached", "AbortError");
                await run(el);
                for (const scope of [hooks, options, config]) {
                    signal.throwIfAborted();
                    await scope?.onAfterAction?.(name, el);
                }
            });
        }

        const chain: ElementChain = {
            then: (success, failure) => queue.then(success, failure),
            catch: failure => queue.catch(failure),
            finally: callback => queue.finally(callback),
            scroll(settings = {}) {
                return action("scroll", settings, el => scrollTarget(el, settings, signal));
            },
            highlight(settings = {}) {
                return action("highlight", settings, el => {
                    stopHighlight();
                    highlight = spotlight(el, settings, signal, highlightEnded);
                    layers.add(stopHighlight);
                });
            },
            guide(settings) {
                return action("guide", settings, async el => {
                    dismissGuide?.();
                    dismissGuide = cancel;
                    try {
                        const choice = await guide(el, settings, signal);
                        if (dismissGuide === cancel) dismissGuide = undefined;
                        signal.throwIfAborted();
                        if (choice === "skip") {
                            skipped = true;
                            stopHighlight();
                            await settings.onSkip?.();
                        } else {
                            await settings.onNext?.();
                        }
                    } finally {
                        if (dismissGuide === cancel) dismissGuide = undefined;
                    }
                });
            },
            focus: hooks => action("focus", hooks, el => el.focus?.({ preventScroll: true })),
            fill: (value, hooks) => action("fill", hooks, el => fill(el, value)),
            click: hooks => action("click", hooks, el => el.click()),
            wait: (ms, hooks) => action("wait", hooks, () => delay(ms, signal)),
            destroy() {
                cancel();
                stopHighlight();
                release();
            },
        };
        return enqueue(async () => { await resolve(); });
    }

    function tag(el: Element, identifier: string) {
        if (!browser()) return () => {};
        const key = "data-" + prefix;
        const previous = el.getAttribute(key);
        el.setAttribute(key, identifier);
        function untag() {
            if (!tags.delete(untag) || el.getAttribute(key) !== identifier) return;
            if (previous === null) el.removeAttribute(key);
            else el.setAttribute(key, previous);
        }
        tags.add(untag);
        return untag;
    }

    function routeChanged(url: string) {
        if (lastUrl === url) return;
        clearLayers();
        if (lastUrl !== undefined) config.onRouteChange?.(url);
        lastUrl = url;
    }

    function bindRouter(adapter: Router) {
        router = adapter;
        return () => {
            if (router !== adapter) return;
            router = undefined;
            lastUrl = undefined;
            destroy();
        };
    }

    async function navigate(url: string, options: { newTab?: boolean; replace?: boolean } = {}) {
        if (!browser()) return;
        const target = new URL(url, window.location.href);
        if (!["http:", "https:"].includes(target.protocol)) throw new TypeError("Unsupported navigation URL.");
        if (options.newTab) {
            window.open(target.href, "_blank", "noopener,noreferrer");
            return;
        }
        clearLayers();
        if (router && target.origin === window.location.origin) {
            const path = target.pathname + target.search + target.hash;
            if (path.startsWith("//")) throw new TypeError("Ambiguous navigation path.");
            await (options.replace ? router.replace(path) : router.push(path));
        } else if (options.replace) window.location.replace(target.href);
        else window.location.assign(target.href);
    }

    return { find, tag, navigate, destroy, bindRouter, routeChanged };
}

export type DomController = ReturnType<typeof DomInteraction>;
