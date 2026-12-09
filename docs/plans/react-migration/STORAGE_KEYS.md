# Web Storage & Cookie Keys Inventory

| Key | Storage Type | Owner File(s) | Value Shape | Lifetime / Notes | Target React Migration Disposition |
|---|---|---|---|---|---|
| `token` | `localStorage` | `auth.js`, `api.js`, `admin.js`, `home.js`, `plotter.js`, `preferences.js`, `schedules.js`, `schedulesStore.js`, `setup.js`, `teams.js`, `teamsSettings.js`, `footer.js` | JWT access token string | 15m JWT | **Removed from storage.** Held in memory only (`src/api/client.ts` + `AuthContext`). |
| `refreshToken` | `localStorage` | `auth.js`, `popup.js`, `admin/session.js` | JWT refresh token string | 7d JWT | **Removed from storage.** Moved to `HttpOnly; Secure; SameSite=Lax` cookie (requires backend change per `AUTH_GAP.md`). |
| `user` | `localStorage` | `auth.js`, `header.js`, `profile.js`, `setup.js`, `preferences.js`, `schedulesStore.js`, `admin.js`, `footer.js` | JSON `{ user_id, name, email, access, role, ... }` | Session | **Removed from storage** (no PII in web storage). Loaded into React state / TanStack Query cache via `/api/user-session` or refresh bootstrap. |
| `schedula-theme` | `localStorage` | `theme.js` | `'light'` \| `'dark'` | Persistent | **Preserved.** Read by `public/theme-init.js` and `src/lib/storage.ts`. |
| `schedula_demo_v1` | `localStorage` | `demo.js` | JSON `{ version: 2, blocks: [...] }` | Persistent | **Preserved** in `src/lib/storage.ts` for landing interactive demo. |
| `plotter-canvas-background` | `localStorage` | `plotter.js` | JSON `{ color, gradient }` | Persistent | **Preserved** in `src/lib/storage.ts`. |
| `schedula.schedules.v1:<userId>:<view>` | `localStorage` | `schedulesStore.js`, `utils.js` | JSON cached schedules + ETag metadata | Session/TTL | **Replaced** by TanStack Query in-memory cache + browser HTTP cache (`ETag` + `Cache-Control: private, no-cache`). |
| `schedula.preferences.backToBack:<identity>` | `localStorage` | `preferences.js` | JSON `{ value, savedAt }` | 30 days | **Replaced** by TanStack Query cache (`/api/preferences`). |
| `schedula.local-dev-signup` | `sessionStorage` | `auth.js` | JSON `{ email, devPin, ... }` | Tab session | **Preserved** in `src/lib/storage.ts` (dev-only helper) or kept in memory during signup step. |
| `schedula.settings.teamId` | `sessionStorage` | `teams.js`, `teamsSettings.js` | Stringified numeric/UUID team ID | Tab session | **Preserved** via URL query param `?team=` + `src/lib/storage.ts` fallback. |
