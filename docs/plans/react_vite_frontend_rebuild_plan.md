# Schedula Frontend Rebuild — AI Agent Instructions (React + Vite + TypeScript)

**Repository:** `CDJ-Builders/SchedulaV1` (verify the exact name with `git remote -v`)
**Mission:** Replace the vanilla multi-page HTML/CSS/JS frontend with a type-safe React + Vite SPA, **with zero change to backend API contracts**, zero third-party runtime hosts, and no regression in security, accessibility, performance, or visual appearance.

Read this whole file before touching anything. Execute phases **in order**. Do not start a phase until the previous phase's **Gate** is fully green.

> **⚠️ MANDATORY AGENT HANDOFF & PROGRESS LOGGING PROTOCOL (`tools/PROGRESS.md`)**
>
> You **MUST** use the untracked file `tools/PROGRESS.md` as your persistent state log across the entire migration so another AI agent can seamlessly resume work if your session runs out of credits or context.
>
> 1. **On Session Start (Before Any Code Changes):**
>    - Check if `tools/PROGRESS.md` exists.
>    - **If starting a fresh migration run (Phase 1, Step 1):** Clear out any existing contents of `tools/PROGRESS.md` first (overwrite it with a clean slate), or create `tools/PROGRESS.md` (creating `tools/` if needed). Verify `tools/PROGRESS.md` is ignored by Git (via `.gitignore` or `.git/info/exclude`) so it remains untracked.
>    - **If resuming an interrupted migration run:** Read `tools/PROGRESS.md` completely first to determine the current phase, completed tasks, modified files, architecture choices, and active blockers—do **not** redo completed work.
> 2. **After Every Subtask / File Group:**
>    - Update `tools/PROGRESS.md` immediately upon completing each meaningful subtask or before ending your turn.
> 3. **Required Log Structure in `tools/PROGRESS.md`:**
>    - **Current Status & Active Phase:** Exact phase/step currently in progress.
>    - **Architecture Decisions Locked In:** Selected rendering, `/admin` bundling, UI primitive, and cutover strategy.
>    - **Completed Tasks:** Checklist (`[x]`) with created/edited file paths and verification notes (build/lint/test status).
>    - **Remaining Tasks:** Ordered checklist (`[ ]`) of upcoming subtasks.
>    - **Known Issues / Blockers / Next Action:** Exact file, line, or command the next agent should execute immediately upon handoff.

---

## 0. Decisions already made (do not re-litigate)

| Topic | Decision |
|---|---|
| Cutover | Build in a **parallel `frontend-react/` folder**; swap with the legacy `frontend/` only at the end (Phase 8). |
| Landing page | **Prerendered at build time** to static HTML and hydrated. All other routes are a client-rendered SPA. |
| Admin portal | **Separate Vite entry point** (own HTML, own bundle). No admin code may appear in the public bundle. |
| UI primitives | **Headless library for Dropdown and Modal only** (Radix UI primitives preferred). **Time picker is hand-built.** Everything else is hand-built on the existing design tokens. |
| Auth | **Access token in memory only** + **HttpOnly refresh cookie** + **CSRF protection**. Backend changes are allowed if the audit (Step 0.4) shows gaps, but only after the stop-and-ask in that step. |
| Data fetching | **TanStack Query** + a thin typed `fetch` client. Responses validated at runtime with **Zod**; TypeScript types are inferred from the Zod schemas. |
| Styling | Keep global design tokens (`tokens.css`, dark theme) as the theme layer; page/component styles become **CSS Modules**, subject to `scripts/check-css.js`. |
| Testing | Vitest + React Testing Library (unit/component), Playwright (smoke flows **and** visual regression vs. the legacy app), axe-core accessibility checks. |
| Third parties | **None at runtime.** npm packages are allowed only if fully bundled locally; no CDN, no analytics, no session replay, no remote fonts. |

---

## 1. Rules of engagement (apply to every step)

1. **Parity first, refactor second.** Do not change API payloads, query params, cookie names, or `localStorage`/`sessionStorage` keys unless a step explicitly says so. Match `backend/routes/*` verbatim.
2. **One step = one commit**, Conventional Commits (`feat(plotter): port TimetableGrid`). Work on branch `feat/react-vite-rebuild`. Tag the end of each phase `react-phase-N`. Never force-push. Never rewrite history.
3. **Never commit secrets or junk.** Verify `.gitignore` covers `.env*`, `node_modules/`, `dist/`, `dist-ssr/`, `playwright-report/`, `test-results/`, and any Kubernetes secret manifests. Never read, print, or copy `.env` values into code, logs, or docs.
4. **Verify, don't assume.** This plan was written without direct repo access. Any file, script, or behaviour named here must be confirmed by reading the repo. If reality differs, record it in `docs/plans/react-migration/DEVIATIONS.md` and adapt.
5. **Gate discipline.** At the end of every phase run the Gate (Section 12). If anything fails, fix it before continuing. Do not skip, mute, or weaken a check to get green.
6. **Windows-friendly.** Assume the developer uses **Windows PowerShell**. Write every npm script and helper in Node.js (no bash-isms, no `&&` chaining in docs, no `rm -rf`). Use `;` or separate commands when documenting PowerShell usage.
7. **File size guidance.** Aim for ≤ ~250 lines per component/hook file. Split by responsibility (view / hook / pure logic), not mechanically by line count.
8. **Pure logic stays pure.** Parsers, models, and schedule math live in `src/lib/` as framework-free TypeScript with their own unit tests. React code calls them; they never call React.
9. **No `any`, no `// @ts-ignore`.** `// @ts-expect-error` only with an explanatory comment and a linked deviation entry.
10. **Dependencies:** pin exact versions (`save-exact=true` in `.npmrc`), commit `package-lock.json`, install with `npm ci` in CI. Before adding any package, check it needs no network access at runtime, is actively maintained, and note it in `docs/plans/react-migration/DEPENDENCIES.md` (name, version, why, size, license). Prefer versions released more than 14 days ago. Use the latest stable React major that all chosen libraries (router, Radix, TanStack Query, Testing Library) officially support, and record the choice.

### Stop-and-ask conditions

Stop and ask the human (do not guess) if:
- `scripts/check-css.js` is incompatible with CSS Modules and the fix is not trivial (Step 0.3).
- The backend needs auth, CORS, cookie, or CSRF changes (Step 0.4).
- A legacy behaviour is ambiguous and the legacy code, tests, and docs disagree.
- Any check requires adding a host to `scripts/allowed-hosts.txt`.
- You would delete or rename anything outside `frontend-react/`, the build/deploy config named in Phase 8, or the new docs folder.

---

## 2. Target structure

```text
frontend-react/
├── index.html                  # public entry (landing prerender template + SPA shell source)
├── admin/
│   └── index.html              # ADMIN entry (separate bundle)
├── vite.config.ts
├── tsconfig.json               # strict: true, noUncheckedIndexedAccess: true
├── eslint.config.js
├── playwright.config.ts
├── vitest.config.ts
├── public/
│   ├── assets/                 # logo, images (self-hosted)
│   ├── fonts/                  # self-hosted .woff2
│   ├── theme-init.js           # tiny same-origin script: sets data-theme before first paint (no inline script)
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── prerender.ts            # builds landing -> dist/index.html
│   ├── check-bundle-size.js
│   └── check-public-bundle.js  # fails if admin code leaked into public chunks
├── e2e/                        # Playwright smoke + visual tests
└── src/
    ├── main.tsx                # public entry: hydrateRoot on "/", createRoot elsewhere
    ├── entry-server.tsx        # SSR render for landing prerender only
    ├── app/                    # App.tsx, routes.tsx, providers, ErrorBoundary, NotFound
    ├── api/                    # client.ts, schemas/*.ts (Zod), auth.api.ts, schedules.api.ts, teams.api.ts, reviews.api.ts
    ├── context/                # AuthContext, ThemeContext
    ├── lib/                    # plotterModel, quickAddParser, exporters/, inputLimits, storage.ts (pure TS)
    ├── styles/                 # tokens.css, base.css, background.css, dark.css (global)
    ├── components/
    │   ├── ui/                 # Button, Card, Input, Dropdown, TimePicker, Dialog, Toast
    │   └── layout/             # AppShell, PublicLayout, AuthenticatedLayout, Navbar, Footer, AnimatedBackground
    ├── features/               # landing, auth, home, setup, builder, plotter, teams, profile
    └── admin/                  # admin app (own main, router with basename "/admin", own api client)
        └── main.tsx
```

**Import boundaries (enforce with ESLint `no-restricted-imports`):**
- `src/features/**` and `src/app/**` must **never** import from `src/admin/**`.
- `src/admin/**` may import only from `src/components/ui`, `src/lib`, `src/styles`, and its own folder.
- Only `src/api/` may call `fetch`. Only `src/lib/storage.ts` may touch `localStorage`/`sessionStorage`.

---

## 3. Phase 0 — Discovery, inventory, and baselines

**Goal:** Understand the legacy app precisely and capture baselines to measure against. **No production code yet.** Output goes to `docs/plans/react-migration/`.

**Step 0.1 — Read constraints.** Read: `docs/ARCHITECTURE.md`, `docs/plans/ui/DESIGN_SYSTEM.md`, `docs/plans/ui/CSS_AUDIT.md`, `docs/plans/ui/DARK_THEME_PLAN.md`, `docs/schemas/SCHEDULA_BACKEND_SCHEMA.md`, `docs/plans/SEO_IMPLEMENTATION_PLAN.md`, `scripts/check-css.js`, `scripts/check-no-third-party.js`, `scripts/allowed-hosts.txt`, `.github/workflows/*`, `vercel.json`, `render.yaml` (if present), `Dockerfile`, `backend/db-server.js`, `backend/middleware/adminNetworkGuard.js`.

**Step 0.2 — Inventories** (write each as a markdown table):
- `ROUTES.md`: every legacy URL (`/index.html`, `/pages/*.html`, `/admin/*`), its auth requirement, the legacy script(s) it loads, and its new SPA path. Proposed mapping: `/` landing, `/login`, `/signup`, `/forgot-password`, `/home`, `/setup`, `/builder`, `/plotter`, `/teams`, `/teams/settings`, `/profile`, `*` → NotFound; admin at `/admin/*`.
- `STORAGE_KEYS.md`: every `localStorage`/`sessionStorage`/cookie key read or written by legacy code (key, owner file, value shape, lifetime).
- `API_CONTRACT.md`: every endpoint the frontend calls (method, path, auth, request shape, response shape, error shape, caching headers). Cross-check against `backend/routes/*` and `docs/schemas/*`. Note which endpoints send `ETag` and where the legacy code uses `If-None-Match` (`schedulesEtag.test.js`).
- `FEATURE_PARITY.md`: a checklist of **every user-visible behaviour** per page (form validations, limits from `inputLimits.js`, empty/error states, keyboard shortcuts, modals, toasts, idle-session behaviour, age attestation, email verification flow, account deletion cascade, shared-schedule visibility toggles). Also confirm whether each of these exists in the repo right now and include it if so: footer "Leave a Review" popup (logged-in only, 600-char limit), landing-page interactive demo, `/api/user-session` and `/api/schedules` caching, Quick Add parser, export (Excel/image), SchedulaML "Smart Schedule" hook in the builder.
- `LEGACY_DEPS.md`: vendored libraries (`exceljs`, `html2canvas`, `wink-nlp`, `wink-eng-lite-web-model`), their versions and sizes, and how legacy code loads them.

**Step 0.3 — CSS lint compatibility.** Read `scripts/check-css.js`. Document exactly what it enforces. Decide whether CSS Modules (hashed class names, `composes`) pass. If not trivially fixable → **stop and ask**.

**Step 0.4 — Auth audit.** Read legacy `auth.js`, `session.js`, backend auth routes/middleware. Produce `AUTH_GAP.md` answering:
- How are access/refresh tokens issued, stored, rotated, and revoked today? Cookie flags (`HttpOnly`, `Secure`, `SameSite`, `Path`, lifetime)?
- Is there a refresh endpoint? Does it rotate refresh tokens and detect reuse?
- Which state-changing endpoints are authenticated by **cookie** (CSRF-relevant) vs. by **Authorization header**?
- Is the SPA same-origin with the API in production (Vercel rewrite/proxy) or cross-origin (CORS + credentials needed)?
- Is there a CSRF token mechanism? What's missing relative to the target design in Section 6?
- Idle-timeout behaviour (`session.js`) and step-up auth for admin (`requireStepUp.js`).

If the target design requires **any** backend change → write the proposed diff list into `AUTH_GAP.md` and **stop and ask** before changing backend code.

**Step 0.5 — Baselines.**
- Run the legacy app locally. Record Lighthouse (mobile + desktop) for `/`, `/login`, `/home`, `/builder`, `/plotter`: LCP, CLS, TBT, total JS/CSS transferred. Save to `BASELINE_PERF.md`.
- Capture **visual baselines** of every page, in light and dark, at 1440×900, 820×1180, 390×844, using the Playwright setup from Phase 1 (do this in Step 1.4, but note the list here). Pages behind auth need a deterministic seeded test user and fixed seed data.

**Gate 0:** All five docs exist, `AUTH_GAP.md` and `DEVIATIONS.md` exist, the human has answered any stop-and-ask items. Commit.

---

## 4. Phase 1 — Scaffolding, tooling, and CI

**Step 1.1 — Scaffold.** In `frontend-react/`: Vite + React + TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`). Add `react-router-dom`, `@tanstack/react-query`, `zod`. Dev-only: `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`, `msw`, `@playwright/test`, `@axe-core/playwright`, `eslint` (flat config) with `typescript-eslint` (strict), `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`, `prettier`.

**Step 1.2 — Vite config.**
- `server.proxy`: `/api` → the backend dev URL (read the port from `backend/db-server.js`/env; do not hardcode secrets).
- `build.sourcemap: false`, `build.target: 'es2020'`, `build.cssCodeSplit: true`.
- **Multi-entry:** `rollupOptions.input = { main: 'index.html', admin: 'admin/index.html' }`.
- Dev-only plugin that rewrites `/admin/*` (non-asset) → `/admin/index.html` so deep admin routes work in dev.
- `manualChunks`: `react-vendor` (react, react-dom, react-router), `query` (TanStack), and keep `exceljs`, `html2canvas`, `wink-*` out of any entry chunk (dynamic import only).
- Only expose env vars prefixed `VITE_`; document that they are **public**. Never put secrets in them.

**Step 1.3 — Lint & guardrails.** ESLint rules: `react/no-danger` = error; `no-restricted-imports` for the boundaries in Section 2; `no-restricted-globals`/`no-restricted-properties` to ban `fetch` outside `src/api` and `localStorage`/`sessionStorage` outside `src/lib/storage.ts`; `eqeqeq`; `no-console` (warn/error except `warn`/`error`). Add `eslint-plugin-jsx-a11y` recommended-strict. Prettier with a committed config.

**Step 1.4 — Test tooling.**
- Vitest config (jsdom, `globals: false`, coverage via `v8`, thresholds set later in Phase 7).
- Playwright config: projects for `chromium` (required) and `webkit`/`firefox` (smoke only). `reducedMotion: 'reduce'`, `animations: 'disabled'` in screenshots, fixed viewport set (Section 9), `fullyParallel`, retries 1 in CI.
- **Visual-regression baselines must be produced in the same environment CI uses** (official Playwright Docker image, Linux). Do not commit Windows-rendered baselines. Provide `npm run test:visual:update` that runs inside that container, and document it for PowerShell users.
- Add a Playwright fixture that **fails any test on**: console `error`, uncaught exceptions, failed same-origin requests (5xx), `securitypolicyviolation` events, and any request to a non-allowed host.

**Step 1.5 — Repo scripts.** Add to `frontend-react/package.json` (all cross-platform): `dev`, `build` (see Step 1.6), `preview`, `typecheck` (`tsc --noEmit`), `lint`, `test`, `test:e2e`, `test:visual`, `check:bundle`, `check:public-bundle`, `check:third-party`, `check:css`, `verify` (runs everything except visual-update).

**Step 1.6 — Prerender pipeline (landing only).** The build must produce:
1. `vite build` → client bundles + SPA shell.
2. `vite build --ssr src/entry-server.tsx --outDir dist-ssr` → server render module.
3. `node scripts/prerender` → renders `<LandingPage />` to HTML and writes:
   - `dist/index.html` = shell with **prerendered landing markup** inside `#root` (served at `/`).
   - `dist/app.html` = shell with an **empty** `#root` (SPA fallback for every other route).
4. `main.tsx` calls `hydrateRoot` only when the pathname is `/` **and** `#root` has children; otherwise `createRoot`.

Rules for the landing route: it must be **SSR-safe** (no `window`/`document`/`localStorage` access during render; use `useEffect` or lazy client-only islands for the interactive demo; render a lightweight static placeholder for the demo during prerender). Include full SEO metadata from `SEO_IMPLEMENTATION_PLAN.md` (title, description, canonical, Open Graph/Twitter tags, JSON-LD if the plan specifies it) in the prerendered `<head>`. For non-landing routes, a tiny `useDocumentTitle` hook sets titles; auth/app pages get `<meta name="robots" content="noindex">`; `NotFound` is `noindex`.

**Step 1.7 — CI.** Add a workflow (without removing existing ones) that runs on the branch: install (`npm ci`), `typecheck`, `lint`, `test`, `build`, `check:*`, `test:e2e`, `test:visual`. Cache npm. Add Dependabot (npm, weekly) and `npm audit --audit-level=high` as a required step (and `npm audit signatures` if supported).

**Gate 1:** Empty app builds; `/` prerenders to static HTML (view-source shows landing text); `/admin/` builds as a separate entry; all scripts run; CI green.

---

## 5. Phase 2 — Design system and UI primitives

**Step 2.1 — Styles & theme.** Copy `tokens.css`, `base.css`, `background.css`, `themes/dark.css` into `src/styles/` **unchanged in values**. Import globally from the entry.
- `public/theme-init.js`: tiny, same-origin, loaded in `<head>` as `<script src="/theme-init.js"></script>` (CSP-safe; **no inline script**). Mirrors legacy `theme.js`: system preference, persisted choice (same storage key as legacy), sets `data-theme` before first paint to avoid flash.
- `ThemeContext` + `useTheme()` for runtime toggling; reads/writes through `storage.ts`.
- Self-hosted fonts via `@font-face` with `font-display: swap`; preload only the critical weight. No Google Fonts.

**Step 2.2 — Primitives** (`src/components/ui/`), each with a Testing Library test and keyboard/ARIA behaviour verified:
- `Button`, `Card/Surface`, `Input` (+ validation helpers and limits from `inputLimits.js` ported to `lib/inputLimits.ts`), `Toast/Feedback`.
- `Dialog` → built on **Radix `Dialog`** (focus trap, Escape, scroll lock, `aria-labelledby/-describedby`, return focus).
- `Dropdown` → built on **Radix `Select`** (or `DropdownMenu` if the legacy control is a menu — decide by reading `customDropdown.js`). Style with the existing tokens and `custom-dropdown.css` visuals.
- `TimePicker` → **hand-built** (see Step 2.3).
- Style everything with CSS Modules on top of the global tokens.
- Radix may set inline `style` via JS; that is fine under CSP (CSSOM), but **no inline `style` attributes may be emitted in the prerendered landing HTML**. Verify with the CSP Playwright fixture.

**Step 2.3 — TimePicker spec (hand-built).** Port behaviour of `timePicker.js`/`time-picker.css` exactly (12h/24h display, minute step, min/max, allowed input formats). Requirements:
- Fully keyboard operable (arrow up/down to step, type to enter, Enter/Escape, Tab order), correct roles (`combobox`/`spinbutton`/`listbox` as appropriate), visible focus, labelled, `aria-invalid` + described error text.
- Pure parse/format/clamp logic in `lib/time.ts` with exhaustive unit tests (midnight/noon, 12am/12pm, invalid input, step rounding, locale-independent).
- Controlled component API: `value: string | null` (the same wire format the backend/legacy uses), `onChange`.
- Works on touch devices; hit targets ≥ 44px.

**Step 2.4 — Layout.** Port `header.js`, `footer.js`, `background.js`, `chrome.css`, `responsive-chrome.css` → `AppShell`, `PublicLayout`, `AuthenticatedLayout`, `Navbar`, `Footer`, `AnimatedBackground`. Honour `prefers-reduced-motion` for the animated background. If the footer review popup exists in legacy, port it as `ReviewDialog` (logged-in only, 600-character limit enforced client-side **and** matching the backend limit, same visuals as other footer popups).

**Gate 2:** All primitives have tests; light/dark visual screenshots of a `/dev/ui-kit` route (dev-only, excluded from the production build) match the legacy components within tolerance; axe reports no violations on the kit page.

---

## 6. Phase 3 — Core services, auth, and domain logic

**Step 3.1 — `storage.ts`.** Typed wrapper over web storage. Keys are exactly those in `STORAGE_KEYS.md`. All reads/writes in `try/catch` (storage can be unavailable). **Never store tokens, passwords, or PII in web storage.**

**Step 3.2 — API client (`src/api/client.ts`).** Typed `apiFetch<T>(path, { method, body, schema, signal })`:
- Same-origin base (`/api`) unless `AUTH_GAP.md` says otherwise; `credentials: 'include'` only where the refresh cookie is needed.
- Attaches `Authorization: Bearer <accessToken>` from the in-memory store.
- Validates every JSON response with the endpoint's Zod schema; schema failure → typed `ApiSchemaError` (log without payload contents).
- Normalized `ApiError { status, code, message, fieldErrors? }`.
- **Single-flight refresh:** on `401`, one shared `refreshPromise` obtains a new access token, then retries the original request **once**. If refresh fails → clear auth state, redirect to `/login` (preserving a validated `next`).
- Honour `AbortSignal`, timeouts, and don't retry non-idempotent requests except after a successful refresh.
- **ETag/caching:** do **not** hand-roll conditional requests. Rely on the browser HTTP cache plus TanStack Query's in-memory cache. Confirm with the backend (and `schedulesEtag.test.js`) that cacheable GETs send `ETag` and `Cache-Control: private, no-cache` and a `Vary` that includes `Authorization`/`Cookie`. If a gap exists, record it in `AUTH_GAP.md` and stop-and-ask.
- Never log tokens, request bodies of auth endpoints, or response bodies containing PII.

Skeleton:

```ts
let accessToken: string | null = null;
let refreshing: Promise<string | null> | null = null;

export const setAccessToken = (t: string | null) => { accessToken = t; };

async function refresh(): Promise<string | null> {
  refreshing ??= (async () => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-CSRF-Token': readCsrfToken() }, // per AUTH_GAP.md design
      });
      if (!res.ok) return null;
      const { accessToken: t } = AccessTokenSchema.parse(await res.json());
      accessToken = t;
      return t;
    } finally { refreshing = null; }
  })();
  return refreshing;
}

export async function apiFetch<T>(path: string, opts: ApiOptions<T>): Promise<T> {
  let res = await send(path, opts);
  if (res.status === 401 && !opts.noRefresh && (await refresh())) res = await send(path, opts);
  if (!res.ok) throw await toApiError(res);
  return opts.schema.parse(await res.json());
}
```

**Step 3.3 — Zod schemas & types.** One schema per entity (`User`, `Schedule`, `CourseBlock`, `Preferences`, `Team`, `Proposal`, `Review`, …) in `src/api/schemas/`, derived from `API_CONTRACT.md`. Export `z.infer` types. Unknown extra fields are tolerated (`.passthrough()` or default strip) but missing/mistyped required fields fail loudly in dev and are reported once in prod.

**Step 3.4 — Auth (`src/features/auth`, `src/context/AuthContext`).**
Target design:
- **Access token:** memory only (module variable + React state for `user`). Short-lived.
- **Refresh token:** `HttpOnly; Secure; SameSite=Lax` (or `Strict` if flows allow), narrow `Path` (`/api/auth`), rotated on every use with reuse detection server-side.
- **Bootstrap:** on app load, `AuthProvider` status is `loading` → call refresh → on success fetch the session/user (consolidate into the existing session endpoint; do not add redundant `/api/user-session` calls) → `authenticated`, else `anonymous`. Render route guards only after bootstrap settles (no flash of wrong content).
- **CSRF:** the browser attaches the refresh cookie automatically, so `POST /api/auth/refresh` and `POST /api/auth/logout` **must** require a CSRF defence: a double-submit token (random value in a non-HttpOnly cookie echoed in `X-CSRF-Token`) or a strict custom-header + `Origin`/`Sec-Fetch-Site` check on the server. Bearer-authenticated endpoints are not CSRF-prone; do not add cookie-auth to them.
- **Cross-tab:** use `BroadcastChannel('schedula-auth')` so logout/login in one tab updates others.
- **Idle timeout:** preserve `session.js` behaviour (same thresholds, warning UI, activity events — passive listeners, throttled).
- `ProtectedRoute` / `PublicOnlyRoute` components. Post-login redirect `next` must be validated: **relative path only, starts with a single `/`, not `//`, not containing a scheme**; otherwise fall back to `/home`.
- Views: `LoginPage`, `SignupPage` (age attestation + email verification flow exactly as legacy), `ForgotPasswordPage`, plus the reset/verify landing handlers if legacy has them (token comes from the URL; **remove it from the address bar** with `history.replaceState` after reading, and never log it).
- Generic error messages for credential failures (no user enumeration); preserve existing rate-limit/lockout UX.
- If backend changes are required and approved in Step 0.4: implement them in a **separate commit series** with backend tests, keep the legacy frontend working until cutover (feature-detect or version the endpoints), and document in `AUTH_GAP.md`.

**Step 3.5 — Query layer.** `QueryClient` defaults: `staleTime` per resource (sensible, documented), `retry: false` for 4xx, `gcTime` modest. On logout: `queryClient.clear()` and drop the in-memory token. Query-key factory in `src/api/keys.ts`. Mutations invalidate precisely (no blanket invalidation).

**Step 3.6 — Pure logic ports (`src/lib/`).**
- `plotterModel.ts` ← `plotterModel.js`. Port `backend/test/plotterModel.test.js` cases **verbatim** into Vitest (`plotterModel.test.ts`) and add property/edge tests (overlap boundaries, midnight rollover, zero-length blocks).
- `quickAddParser.ts` + `quickAddExamples.ts` ← legacy. Port `backend/test/quickAddParser.test.js` verbatim. Load `wink-nlp` and `wink-eng-lite-web-model` via **dynamic `import()`** (run in a Web Worker if parsing exceeds ~16 ms on the examples; measure). Provide `parseQuickAdd(input): Promise<ParseResult>`.
- `exporters/`: define an `Exporter` interface (`id`, `label`, `export(schedule, options): Promise<void | Blob>`) and a small registry. Implement `excelExporter` (dynamic-import `exceljs`; port `scheduleExcel.js`) and `imageExporter` (dynamic-import `html2canvas` for parity; log "evaluate `html-to-image`" in `TECH_DEBT.md`). Keep the model → export path data-driven (blocks as structured data, not DOM scraping where avoidable) so additional exporters (e.g. a design-tool export where every block is its own layer) can be registered later without touching the toolbar.
- **Dual-run parity test:** until cutover, a Vitest suite feeds a shared fixture set into **both** the legacy module and the new TS module and asserts identical output. Delete only in Phase 8.

**Gate 3:** `typecheck`, `lint`, unit tests all green; ported legacy tests pass unchanged; auth integration tests (MSW) cover: bootstrap success/failure, 401 → refresh → retry, refresh failure → logout, concurrent 401s share one refresh, cross-tab logout, `next` redirect validation. If backend was changed: backend `npm test` green.

---

## 7. Phase 4 — Public pages

**Step 4.1 — Landing (prerendered) `src/features/landing/`.** Port `index.html`, `landing.js`, `demo.js`, `landing.css`, `demo.css`. SSR-safe (Step 1.6). Interactive demo (add/edit sample blocks) loads as a client-only lazy island with a static placeholder during prerender; it must not call authenticated APIs. Ensure `robots.txt`, `sitemap.xml` (only indexable URLs: `/`), canonical URLs, and structured data are preserved in `public/` / the prerendered head. Landing JS budget is the strictest in the app (Section 10).

**Step 4.2 — Auth pages** (from Step 3.4) with visual parity and a11y: labelled fields, `autocomplete` attributes (`username`, `current-password`, `new-password`, `one-time-code`), error summaries linked with `aria-describedby`, no password in the DOM beyond the input, paste allowed.

**Step 4.3 — NotFound, error boundaries.** Route-level `ErrorBoundary` with a safe fallback (no stack traces to users). `NotFound` replaces legacy `404.html` (note: SPA cannot return HTTP 404 for unknown paths; `noindex` meta is the mitigation — document this).

**Gate 4:** View-source of `/` contains the real landing content and metadata; Playwright: landing hydrates without hydration warnings; auth flows pass E2E against a seeded backend; visual diffs for these pages within tolerance (light/dark × 3 viewports).

---

## 8. Phase 5 — Authenticated feature pages

For **each** step below: (a) port UI + hooks, (b) unit/component tests, (c) E2E smoke for the critical path, (d) visual-regression screenshots vs. legacy baselines, (e) tick items in `FEATURE_PARITY.md`. Each route is a lazy-loaded chunk (`React.lazy` + `Suspense` fallback matching the legacy loading style).

**Step 5.1 — Setup/onboarding** (`setup.html`, `setup.js`, `preferences.js`): break preferences, back-to-back tolerance, time windows. Use `TimePicker`/`Dropdown`. Form state via controlled components (no giant uncontrolled DOM reads).

**Step 5.2 — Home/dashboard** (`home.html`, `home.js`, `dashboard.css`): saved schedules, quick actions, review modal if present. Use TanStack Query with the existing schedule endpoints; no duplicate session calls.

**Step 5.3 — Builder** (`builder.html`, `schedules.js`, `schedulesStore.js`, `builder.css`, `quick-add.css`): subcomponents `CourseForm`, `QuickAddModal`, `GeneratedScheduleList`, `RecommendationPanel`. `schedulesStore.js` is replaced by TanStack Query + a small `useReducer` for local draft state. If the Smart Schedule/ML recommendation hook exists in the repo, port it as a mutation behind the same endpoint, preserving loading/error/empty states.

**Step 5.4 — Plotter** (`plotter.html`, `plotter.js`, `plotter.css`) — the highest-risk page:
- State: one `useReducer` (`plotterReducer`) over the pure `plotterModel`; actions are serializable; undo/redo only if legacy has it.
- Components: `TimetableGrid`, `TimeBlock`, `BlockEditorModal`, `ConflictIndicator`, `ExportToolbar`.
- Interaction: **Pointer Events** with `setPointerCapture`, `requestAnimationFrame`-throttled drag/resize, snap math in `plotterModel`, `touch-action` set correctly for the grid. `TimeBlock` and grid cells wrapped in `React.memo` with stable props; derive positions with `useMemo`; avoid re-rendering the whole grid on pointer move (keep drag preview state local to the dragged block).
- Accessibility: blocks are focusable; keyboard alternatives for move/resize (arrow keys / modifier+arrows) and for creating blocks; conflicts announced via an `aria-live="polite"` region; colour is never the only conflict signal.
- Export: toolbar uses the exporter registry; heavy libs load only on click, with a pending state and error toast.
- E2E: create, edit, drag, resize, delete, conflict detection, export (assert a download occurs and is non-empty), persistence after reload.

**Step 5.5 — Teams** (`teams.html`, `teams-settings.html`, `teams.js`, `teamProposals.js`, `teamPreferences.js`, `teamsSettings.js`): split the 39 KB script into feature hooks (`useTeam`, `useProposals`, `useTeamPreferences`) and components. Role-based UI gating mirrors backend permissions, but **the backend remains the authority** — never rely on hidden UI for security.

**Step 5.6 — Profile & compliance** (`profile.html`, `profile.js`, `profile.css`): account settings, shared-schedule visibility toggles, account deletion with the full confirmation cascade (re-auth/typed confirmation as in legacy), data-export/consent items if present. Deletion must clear query cache, in-memory token, and web-storage keys.

**Gate 5:** All `FEATURE_PARITY.md` items for pages 5.1–5.6 are ticked or have an approved deviation; all E2E smoke + visual tests green; axe: zero serious/critical violations on every page; per-route chunk sizes within budget; `exceljs`/`html2canvas`/`wink-*` appear **only** in lazy chunks (verified by `check:bundle`).

---

## 9. Phase 6 — Admin portal (separate entry)

**Step 6.1 — Admin app** in `src/admin/` with its own `main.tsx`, router (`basename="/admin"`), API client, and Zod schemas. Port `admin/index.html`, `admin.js`, `admin.css`, `api.js`, `session.js`, `requireStepUp.js`.
- Preserve: step-up authentication prompts, **idle session timeout**, role-based UI gating, audit-log tables (paginated, no unbounded rendering — add windowing only if row counts demand it), system-health diagnostics.
- Admin auth uses the same token model as Section 6 but its own session/idle policy exactly as legacy; admin tokens are never shared with the public app's storage.
- Confirm `adminNetworkGuard.js` path expectations (`/admin`, `/api/admin/*`) still match; do not weaken the guard.
- Admin pages send `noindex` meta and are excluded from `sitemap.xml`.

**Step 6.2 — Isolation checks.** `check:public-bundle` scans `dist/assets/*` referenced by `dist/index.html` and `dist/app.html` and **fails** if any chunk contains admin-only markers (e.g. an `ADMIN_BUNDLE_MARKER` constant exported only from `src/admin/`) or imports from `src/admin`. Add the inverse check for accidental public-code duplication bloat (report only).

**Gate 6:** Admin E2E (login, step-up, role gating, idle timeout, audit table) green; public bundle contains no admin code; visual baselines for admin pages captured and matching.

---

## 10. Phase 7 — Hardening, performance, SEO, accessibility

**Step 7.1 — Security headers & CSP** (configure in `vercel.json` `headers`, and mirror in `render.yaml`/Docker/nginx config if used). Starting point — tighten, never loosen, and keep it passing the Playwright CSP fixture:

```text
Content-Security-Policy:
  default-src 'self';
  script-src 'self';
  style-src 'self';
  img-src 'self' data: blob:;
  font-src 'self';
  connect-src 'self' <API origin only if cross-origin>;
  worker-src 'self' blob:;
  object-src 'none'; base-uri 'self'; form-action 'self';
  frame-ancestors 'none'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload   (only once HTTPS-everywhere is confirmed)
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
Cross-Origin-Opener-Policy: same-origin
```

Notes: no `'unsafe-inline'`, no `'unsafe-eval'` (verify `exceljs`, `html2canvas`, `wink-nlp` and the Vite build do not need them; if one does, **stop and ask**). If `style-src 'self'` breaks a library's injected `<style>` tags, prefer a different library or a nonce-free alternative rather than relaxing the policy.

**Step 7.2 — Caching headers.** `/assets/*` (hashed): `public, max-age=31536000, immutable`. `index.html`, `app.html`, `admin/index.html`, `theme-init.js`: `no-cache`. API responses are the backend's responsibility (see Step 3.2).

**Step 7.3 — Security review checklist** (record results in `SECURITY_REVIEW.md`):
- No `dangerouslySetInnerHTML`; any HTML from users/backend is rendered as text. If rich text is unavoidable, sanitize with a bundled sanitizer and add tests.
- No tokens/PII in web storage, URLs, logs, or error messages; reset/verify tokens stripped from the URL after read.
- All outbound requests are same-origin (or the single approved API origin); `check:third-party` run against `dist/**` **including JS chunks and CSS**, not just HTML.
- `npm audit` clean at `high`+; lockfile committed; no `postinstall` scripts from new dependencies without review.
- Open-redirect test for `next`; clickjacking (`frame-ancestors`) test; logout fully clears state and cookies; refresh-token reuse test (if backend supports detection).
- Source maps disabled in production output; no `.env`/secret strings in `dist/` (grep for known key names).
- Rate-limit/lockout messages don't enable user enumeration.

**Step 7.4 — Performance budgets** (starting targets — replace with measured legacy baselines from `BASELINE_PERF.md` if those are stricter; new app must not regress LCP/CLS/TBT):
- Landing: initial JS ≤ 120 kB gzip, CSS ≤ 30 kB gzip; no layout shift from fonts or the demo island.
- Each route chunk ≤ 100 kB gzip; shared vendor chunk ≤ 150 kB gzip.
- `exceljs`, `html2canvas`, `wink-*`: never in initial or route entry chunks.
- Enforce via `scripts/check-bundle-size.js` reading `dist/` (fail CI on breach). Re-run Lighthouse on the same pages as Step 0.5 and record in `PERF_RESULT.md`.

**Step 7.5 — Accessibility.** axe on every route in light and dark; manual keyboard-only pass on Builder, Plotter, dialogs, TimePicker, Dropdown; check focus order, visible focus, contrast against tokens in both themes, reduced-motion behaviour, zoom to 200%/400% reflow, and screen-reader names for all controls. Zero serious/critical axe issues.

**Step 7.6 — SEO verification.** Prerendered `/` has correct `<title>`, description, canonical, OG/Twitter tags, JSON-LD, one `<h1>`, semantic landmarks; `robots.txt` and `sitemap.xml` correct; non-indexable routes marked `noindex`.

**Step 7.7 — Test coverage.** Set Vitest coverage thresholds: `src/lib/**` ≥ 90% lines/branches; `src/api/**` ≥ 80%; others informational. Add them to CI.

**Gate 7:** All checks above pass in CI; `SECURITY_REVIEW.md`, `PERF_RESULT.md` committed.

---

## 11. Phase 8 — Cutover, deployment, and cleanup

**Step 8.1 — Legacy URL redirects.** Add permanent redirects so old links (including **emails** for verification/password reset and any bookmarks) keep working, **preserving query strings**: `/index.html` → `/`; `/pages/login.html` → `/login`; `/pages/signup.html` → `/signup`; `/pages/forgot-password.html` → `/forgot-password`; `/pages/home.html` → `/home`; `/pages/setup.html` → `/setup`; `/pages/builder.html` → `/builder`; `/pages/plotter.html` → `/plotter`; `/pages/teams.html` → `/teams`; `/pages/teams-settings.html` → `/teams/settings`; `/pages/profile.html` → `/profile`; `/admin/index.html` → `/admin/`. Verify the exact legacy list from `ROUTES.md`. Check what URLs the **backend** embeds in emails and update the backend config/templates if they point to `.html` paths (stop-and-ask if changes are needed).

**Step 8.2 — Rewrites.** `/admin` and `/admin/*` → `/admin/index.html`; every other non-file path (not `/api/*`, not static assets, not `/`) → `/app.html`. `/` serves the prerendered `index.html`.

**Step 8.3 — Build & deploy config.** Update, based on what actually exists in the repo (Vercel, Docker, Render, GitHub workflows): root `package.json` scripts, `scripts/build.js` / `scripts/build-public.js`, `vercel.json` (`outputDirectory`, `rewrites`, `redirects`, `headers`), `Dockerfile` (multi-stage: build with Node, serve static `dist/` — do not ship `node_modules` or dev tooling in the runtime image), `render.yaml`. Ensure env vars used at build time are documented and contain no secrets.

**Step 8.4 — Swap.** Tag `pre-react-cutover`. Using `git mv`: `frontend/` → `frontend-legacy/`, `frontend-react/` → `frontend/`. Fix paths in configs/workflows. Re-run **all** gates, including the legacy-vs-new visual comparison (baselines were captured from legacy in Phase 0). Smoke the deployed preview environment end to end (auth, builder, plotter export, teams, profile, admin).

**Step 8.5 — Rollback plan.** Document in `ROLLBACK.md`: revert the cutover commit or redeploy tag `pre-react-cutover`; confirm that backend changes (if any) remain backward compatible with the legacy frontend for at least one release.

**Step 8.6 — Cleanup (requires explicit human approval first).** In a **separate commit after approval**: delete `frontend-legacy/`, legacy root HTML (`index.html`, `404.html`), `/pages/*`, legacy vendored libs that are now npm-bundled, the dual-run parity tests, and obsolete scripts. Update `docs/ARCHITECTURE.md`, `README`, `docs/plans/ui/*`, and CI to reflect the new structure. Keep `scripts/check-css.js` and `scripts/check-no-third-party.js` active against the new output.

**Gate 8 (definition of done):** All CI checks green on the swapped tree; `FEATURE_PARITY.md` 100% ticked or approved deviations; security, perf, a11y, SEO docs complete; redirects verified (including query-string preservation); rollback documented; human sign-off recorded.

---

## 12. Standard Gate checklist (run at the end of every phase)

```text
npm run typecheck        # tsc --noEmit, zero errors
npm run lint             # zero errors, zero warnings in new code
npm run test             # unit/component tests
npm run build            # client + SSR + prerender succeed
npm run check:bundle     # size budgets + lazy-only heavy libs
npm run check:public-bundle   # no admin code in public chunks
npm run check:third-party     # no external hosts in dist/** (HTML, JS, CSS)
npm run check:css        # repo CSS rules
npm run test:e2e         # Playwright smoke (fails on console errors / CSP violations / external hosts)
npm run test:visual      # screenshot diffs vs legacy baselines
(cd backend; npm test)   # unchanged backend tests still pass (use PowerShell-safe equivalent: Set-Location backend; npm test; Set-Location ..)
```

**Visual-regression settings:** viewports 1440×900, 820×1180, 390×844; light and dark; animations disabled; fonts loaded before capture; dynamic regions (dates, avatars, timestamps) masked or frozen with a fixed clock and seeded data; `maxDiffPixelRatio` ≤ 0.01 by default, any higher threshold must be justified per-screenshot in `DEVIATIONS.md`.

---

## 13. Deliverables the agent must leave behind

- `frontend-react/` (later `frontend/`) fully working, with all scripts above.
- `docs/plans/react-migration/`: `ROUTES.md`, `STORAGE_KEYS.md`, `API_CONTRACT.md`, `FEATURE_PARITY.md`, `LEGACY_DEPS.md`, `AUTH_GAP.md`, `BASELINE_PERF.md`, `PERF_RESULT.md`, `SECURITY_REVIEW.md`, `DEPENDENCIES.md`, `DEVIATIONS.md`, `TECH_DEBT.md`, `ROLLBACK.md`.
- A short `PROGRESS.md` updated after every phase: what's done, what's next, open questions.

---

## 14. Final reminders

1. Parity first. Security second to none. Refactor only after parity is proven.
2. When uncertain, read the code; when still uncertain, **ask**.
3. Never weaken a guardrail (CSP, lint rules, audits, tests, third-party checks) to make something pass.
4. Keep commits small, reversible, and well described.
