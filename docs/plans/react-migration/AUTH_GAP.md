# Auth Audit & Gap Analysis (Step 0.4)

## Current Legacy Implementation
1. **Token issuance & storage (`backend/services/authService.js`, `frontend/scripts/auth.js`):**
   - `POST /api/login` issues a 15m JWT access token (`token`, payload `{ user_id, session_id }`) and a 7d JWT refresh token (`refreshToken`, payload `{ user_id }`), returning **both** in the JSON response body.
   - Legacy frontend stores `token`, `refreshToken`, and `user` in `localStorage`.
2. **Refresh & rotation (`POST /api/refresh`, `backend/services/authService.js`):**
   - Expects `{ refreshToken }` in `req.body`.
   - Verifies JWT, checks `refresh_tokens` table (`revoked_at IS NULL`, `expires_at > NOW()`, `created_at > NOW() - 7d`), issues a new `token` + `refreshToken`, and atomically updates `token_hash` in `refresh_tokens`.
   - If `rotation.rowCount === 0`, returns `401 Refresh token already used`. (Note: does not revoke the entire `session_id` on reuse; only rejects the replayed token.)
3. **Logout (`POST /api/logout`):**
   - Expects `{ refreshToken }` in `req.body` and sets `revoked_at = CURRENT_TIMESTAMP`.
4. **Auth transport & CORS (`backend/db-server.js`, `backend/middleware/auth.js`):**
   - All authenticated endpoints use `Authorization: Bearer <token>`. **Zero** endpoints currently use cookies.
   - Production (`vercel.json`) rewrites `/api/:path*` to Render, so browser requests are **same-origin**. Local dev (`vite.config.ts` proxy) is also **same-origin**.
   - `corsOptions` in `backend/db-server.js` currently has `allowedHeaders: ['Content-Type', 'Authorization']` and does not set `credentials: true`.
5. **CSRF:**
   - No CSRF protection exists today because no cookies are used.
6. **Admin idle timeout & step-up:**
   - `admin/session.js` + `admin/admin.js` handle logout and 401 redirects; `backend/middleware/auth.js` enforces 7-day session lifetime and updates `last_activity_at` (throttled to 60s).
   - `backend/middleware/requireStepUp.js` verifies `req.body.password` for sensitive super-admin actions.

## Gaps vs. Target Design (Section 0 & Section 6)
The target design requires:
- Access token in **memory only** (never `localStorage`).
- Refresh token in an **`HttpOnly; Secure; SameSite=Lax`** cookie (`Path=/api`), rotated on every use.
- **CSRF defence** (double-submit cookie `schedula_csrf` echoed in `X-CSRF-Token` header) on `POST /api/refresh` and `POST /api/logout`.

## Proposed Backend Changes (Requires Human Approval Before Editing Backend)
To support the target auth design while **keeping the legacy frontend working** until Phase 8 cutover:

1. **`backend/routes/auth.js`:**
   - On `POST /api/login`: set `schedula_refresh` cookie (`HttpOnly`, `Secure` in prod, `SameSite=Lax`, `Path=/api`, `maxAge=7d`) **and** `schedula_csrf` cookie (non-HttpOnly, `Secure` in prod, `SameSite=Lax`, `Path=/`). Keep returning `{ token, refreshToken, ... }` in JSON until legacy cutover (or gate `refreshToken` omission behind a header/flag) so legacy `auth.js` continues to work.
   - On `POST /api/refresh`: read refresh token from `req.cookies?.schedula_refresh` (or `Cookie` header) **or** `req.body.refreshToken` (legacy fallback). When using the cookie path, require `X-CSRF-Token` header to match `schedula_csrf` cookie. Rotate and set the new `schedula_refresh` cookie.
   - On `POST /api/logout`: read refresh token from cookie or `req.body.refreshToken`; if cookie-authenticated, require `X-CSRF-Token`; clear `schedula_refresh` and `schedula_csrf` cookies.
2. **`backend/services/authService.js`:**
   - (Optional hardening) On refresh token reuse detection (`rotation.rowCount === 0`), revoke all tokens for that `session_id`.
3. **`backend/db-server.js`:**
   - Parse cookies (lightweight parser or `cookie-parser`) and add `'X-CSRF-Token'` to `corsOptions.allowedHeaders` (plus `credentials: true` when `CORS_ORIGINS` is configured).
4. **Tests:** Add unit/integration tests in `backend/test/` for cookie-based refresh, CSRF rejection when `X-CSRF-Token` is missing/mismatched, and legacy body-based fallback.
