# Deviations Log

Record any differences discovered between the migration plan and the actual repository, or approved deviations from defaults.

| Date | Phase / Step | Plan Assumption | Actual Repository Reality | Action / Resolution |
|---|---|---|---|---|
| 2026-12-09 | Header / Step 1.2 | Plan cites repo `CDJ-Builders/SchedulaV1` and branch `feat/react-vite-rebuild`. | `git remote -v` is `CDJ-Builders/Schedula`; active branch is `dev/react`. | Use `dev/react` (or branch from it) and note actual remote name. |
| 2026-12-09 | Step 0.1 | Plan references `docs/plans/ui/DESIGN_SYSTEM.md` and `docs/plans/SEO_IMPLEMENTATION_PLAN.md`. | `SEO_IMPLEMENTATION_PLAN.md` is at `docs/plans/stack/SEO_IMPLEMENTATION_PLAN.md`. | Read from actual path. |
| 2026-12-09 | Step 0.1 | Plan mentions `frontend/css/custom-dropdown.css` and `time-picker.css` at root of `css/`. | Component stylesheets live under `frontend/css/components/` (`custom-dropdown.css`, `time-picker.css`, etc.) and `frontend/css/themes/dark.css`. | Account for `components/` and `themes/` subdirectories when porting styles. |
| 2026-12-09 | Step 0.3 | Plan asks whether CSS Modules are compatible with `scripts/check-css.js`. | `scripts/check-css.js` checks `!important` count (`<= 932`), `outline: none/0`, and `<link rel="stylesheet">` resolution in legacy HTML files. | CSS Modules (`*.module.css`) are compatible as long as `outline: none/0` is avoided and `!important` stays under the ratchet. In Phase 8, `check-css.js` paths will be updated for `frontend/` Vite CSS. |
| 2026-12-09 | Step 0.4 | Target auth design uses access token in memory + `HttpOnly` refresh cookie + CSRF token. | Legacy backend (`backend/routes/auth.js`, `authService.js`) returns `token` and `refreshToken` in JSON body and reads `refreshToken` from `req.body`; no `HttpOnly` cookie or CSRF check exists yet. | Documented in `AUTH_GAP.md`; **stop-and-ask** human before modifying backend auth routes. |
