# DomInteraction

Standalone example for two routes. Nothing runs until the application mounts the provider and the user starts the tour. Use the provider once in the persistent root, above both pages. The controller works without Next.js, but internal navigation then uses the browser.

## Shared client wrapper

Create `components/TourRoot.tsx` when integrating. The default provider uses the singleton from `@/lib/dom`; this example passes a separate instance for logging. Use that same instance throughout the tour.

```tsx
"use client";

import { useState, type ReactNode } from "react";
import DOMProvider from "@/lib/components/DOMProvider";
import { DomInteraction } from "@/lib/dom";

const tour = DomInteraction({
    timeout: 12000,
    onElementFound: (_, id) => console.info("Found", id),
    onElementNotFound: id => console.warn("Missing", id),
    onBeforeAction: action => console.info("Starting", action),
    onAfterAction: action => console.info("Finished", action),
    onDomMutation: records => console.debug("DOM changes", records.length),
    onRouteChange: url => console.info("Arrived", url),
});

export default function TourRoot({ children }: { children: ReactNode }) {
    const [running, setRunning] = useState(false);
    const [error, setError] = useState("");

    async function start() {
        if (running) return;
        setRunning(true);
        setError("");
        const stop = new AbortController();
        try {
            await tour.find("welcome", { signal: stop.signal })
                .scroll().highlight({ color: "#2563eb", padding: 8 })
                .guide({
                    title: "Welcome",
                    description: "Next, we’ll open the sample profile.",
                    nextLabel: "Open profile",
                    onSkip: () => stop.abort(),
                });
            if (stop.signal.aborted) return;

            await tour.navigate("/sample-profile");
            await tour.find("sample-name", { signal: stop.signal })
                .scroll().highlight().guide({
                    title: "Display name",
                    description: "Try a generated name in this demo field.",
                    position: "right",
                    nextLabel: "Try it",
                    skipLabel: "End tour",
                    onSkip: () => stop.abort(),
                }).focus().fill(() => "Guest " + new Date().getFullYear(), {
                    onAfterAction: () => console.info("Demo name entered"),
                });
            if (stop.signal.aborted) return;

            await tour.find("preview", { signal: stop.signal }).wait(300).guide({
                title: "Preview",
                description: "Show your sample name without saving it.",
                nextLabel: "Preview name",
                onNext: () => console.info("Preview requested"),
            }).click();
        } catch (cause) {
            console.error(cause);
            setError("The tour stopped. Please try again.");
        } finally {
            stop.abort();
            setRunning(false);
        }
    }

    return (
        <DOMProvider controller={tour}>
            <button disabled={running} onClick={start}>Start demo</button>
            {error && <p role="alert">{error}</p>}
            {children}
        </DOMProvider>
    );
}
```

App Router: place `<TourRoot>{children}</TourRoot>` inside the root layout body. Pages Router: wrap `<Component {...pageProps} />` in `TourRoot` in `pages/_app.tsx`. Keep the factory and callbacks on the client side of the Server Component boundary.

## Demo pages

Use `app/sample/page.tsx` and `app/sample-profile/page.tsx`, or `pages/sample.tsx` and `pages/sample-profile.tsx`. Start on `/sample`.

```tsx
export default function Sample() {
    return <h1 dom-hook-welcome="">Your workspace</h1>;
}
```

```tsx
"use client";

import { useState } from "react";

export default function Profile() {
    const [name, setName] = useState("");
    const [preview, setPreview] = useState("");
    return (
        <main>
            <label>Display name
                <input data-dom-hook="sample-name" value={name}
                    onChange={event => setName(event.target.value)} />
            </label>
            <button id="preview" onClick={() => setPreview(name)}>Preview</button>
            <output>{preview}</output>
        </main>
    );
}
```

## Behavior

- Use a stable, unique hook. In JSX use an empty string for a presence attribute. `find("submit")` checks `dom-hook-submit`, `data-dom-hook="submit"`, then `id="submit"`. Use `prefix` and `timeout` (milliseconds) globally or per find. For existing nodes, `const undo = dom.tag(element, "submit")` adds the data attribute. Call `undo()` on unmount.
- Await each chain before starting the next. Each find has its own queue. App Router push initiates navigation; use a destination-specific hook so the next find can wait for mounting. Navigation options are `replace` and `newTab`. Only same-origin links use Next.js.
- Pass hooks to the factory, find, or individual actions. Scroll, highlight and guide take hooks in their options. Fill and wait take hooks as a second argument. The optional mutation callback runs while a chain is pending. The provider handles route notifications and unmount cleanup.
- Highlight starts its own timer; use `.wait(ms)` for pacing. Skip or Escape ends the current chain. Use one abort signal across steps to stop a whole tour. `chain.destroy()` cancels immediately. `dom.destroy()` cancels all chains, overlays and dynamic tags. You can reuse the controller afterward. A timeout rejects with `ElementNotFoundError`.
- SSR imports, construction and actions are safe. Start interactive work from an event or effect. Only accept trusted, application-defined actions and destinations. Keep credentials and input values out of logs.
