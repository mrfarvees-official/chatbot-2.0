## Work efficiently

- Keep replies and progress updates concise. Lead with the result.
- Use the conversation and known project context first. Call tools only to resolve a specific uncertainty, make a change, or verify the result.
- Batch independent checks, limit output to relevant lines, and avoid repeated reads or speculative commands.
- Choose focused verification appropriate to the change. Run broader checks when shared behavior or project requirements call for them.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Admin authentication

For `/admin/parent` and all nested routes, call `await requireParent()` from `@/features/auth/server/guards` in each page, Server Action, and route handler before accessing protected data. This guard calls `requireAuth()` and checks `isParent()`. Guests go to `/login` and signed-in nonmembers go to `/admin/dashboard`. Active parent staff and owners both qualify. Use a separate ownership check only when an action requires it.

Wrap the async component that calls `requireAuth()` in a page-level `Suspense` boundary with an action-specific `AuthLoading` fallback so session checks can stream during navigation.

Every `/admin/*` route requires authentication. Call `await requireAuth()` from `@/features/auth/server/guards` in each admin page before rendering protected content or fetching data. The guard redirects guests to `/login`. Also guard admin Server Actions and route handlers directly, since layouts can be reused across navigations.

## Loading states

Use the shared full-screen `AuthLoading` component for authentication actions, their redirects, and blocking admin navigation. Pass a short, accessible message describing the current action, such as “Logging you in…” or “Creating your account and workspace. Please be patient…”. Keep the underlying view covered until the destination is ready or the form can show an error.

## DomInteraction

Keep the tour library in `lib/` opt-in. Wait for an explicit integration request before mounting the provider, tagging app elements, or exposing actions to the chatbot. See [the complete cross-page tour](lib/DOM-GUIDE.md).

- Use the shared `dom` from `@/lib/dom` or create a stable `DomInteraction(config)` instance. Mount `DOMProvider` from `@/lib/components/DOMProvider` once in a persistent client wrapper with the same controller.
- Target stable `dom-hook-save=""`, `data-dom-hook="save"`, or `id="save"` hooks. For existing elements use `dom.tag(element, "save")` and return its cleanup from the owning effect.
- Await each chain, e.g. `await dom.find("save").scroll().highlight().guide({ title: "Save", description: "Save your draft." }).click();`. After navigation, find a destination-specific hook. Share an AbortController across steps and abort on skip or cancellation.
- Keep tours in client event handlers or effects. Map chatbot requests to approved, named tours and trusted destinations. Require user confirmation before consequential actions. Keep secrets and form values out of lifecycle logs.

## Searchable dropdowns

- Use `SearchSelect` from `@/features/shared/search-select` for every dropdown, including filters and registration. Keep small fixed choices searchable locally with `options`.
- For dynamic choices, use a dedicated GET route per resource. Accept `q` and return an array of `{ value: string, label: string }` via `optionResults`. Guard parent routes with `requireParent()` and workspace routes with `requireAuth()` plus a workspace authorization check.
- Reset dependent selections when their parent changes. Recheck workspace, selected IDs and active status on submission. Invite new customers by email through signup. Create their workspace and Tenant Owner membership only at registration. Existing customer contact invitations use the saved email on the server.
