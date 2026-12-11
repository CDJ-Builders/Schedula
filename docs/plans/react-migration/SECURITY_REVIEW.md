# Security Review Checklist (Phase 7)

## Verified Controls
- **XSS / DOM Injection:** Zero `dangerouslySetInnerHTML` usages; enforced via ESLint `'react/no-danger': 'error'`. All user/backend strings render as React text nodes.
- **Auth & Token Storage:** Access token held **in memory only** (`src/api/client.ts`); refresh token stored in `HttpOnly; SameSite=Lax` cookie (`schedula_refresh`) with `schedula_csrf` / `X-CSRF-Token` double-submit CSRF protection on `POST /api/refresh` and `POST /api/logout`.
- **Web Storage Hygiene:** ESLint bans direct `localStorage`/`sessionStorage` access outside `src/lib/storage.ts`. No tokens, passwords, or PII stored in web storage.
- **Open Redirect Protection:** `validateNextPath` (`src/features/auth/validateNext.ts`) restricts post-login redirects to single-slash relative paths.
- **Third-Party Isolation:** `npm run check:third-party` scans all `dist/**` HTML, JS, and CSS files and verifies zero unapproved external runtime hosts or tracking packages.
- **Admin Bundle Isolation:** `npm run check:public-bundle` verifies zero admin markers or chunks appear in public `index.html` or `app.html`.
- **Source Maps:** `build.sourcemap: false` in `vite.config.ts`; no `.map` files emitted in `dist/`.
- **CSP & Security Headers:** Target `vercel.json` headers (applied in Phase 8) use `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`.

## `npm audit` Findings
- `npm audit --audit-level=high` flagged transitive issues in dev-only `vitest`/`vite` (`tinypool`, `vite`) and `exceljs` (`unzipper`) + `zod <4.6.6`. No runtime tracking or secret-exposure dependencies exist. Upgrade path tracked for post-cutover maintenance.
