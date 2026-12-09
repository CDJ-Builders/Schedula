# SchedulaV1 CSS Audit (`dev/frontend`)

Read-only audit of all 21 stylesheets (`frontend/css/*.css` + `admin/admin.css`), 13 HTML pages, and JS runtime class hooks.

## 1. Re-verified Load Order & `:root` Token Winners

- `index.html`: `landing.css` -> `chrome.css` -> `popup.css` -> `dark-theme.css` -> `responsive-chrome.css` -> `demo.css`
- `pages/home.html`: `theme.css` -> `dashboard.css` -> `background.css` -> `chrome.css` -> `popup.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/builder.html`: `theme.css` -> `builder.css` -> `quick-add.css` -> `background.css` -> `chrome.css` -> `popup.css` -> `custom-dropdown.css` -> `time-picker.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/plotter.html`: `theme.css` -> `plotter.css` -> `custom-dropdown.css` -> `background.css` -> `chrome.css` -> `popup.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/profile.html`: `theme.css` -> `profile.css` -> `background.css` -> `chrome.css` -> `popup.css` -> `custom-dropdown.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/setup.html`: `theme.css` -> `auth.css` -> `background.css` -> `builder.css` -> `profile.css` -> `quick-add.css` -> `chrome.css` -> `popup.css` -> `custom-dropdown.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/login.html` & `pages/signup.html`: `main.css` -> `theme.css` -> `background.css` -> `chrome.css` -> `auth.css` -> `popup.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/forgot-password.html`: `theme.css` -> `auth.css` -> `background.css` -> `chrome.css` -> `popup.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/teams.html`: `theme.css` -> `background.css` -> `chrome.css` -> `popup.css` -> `teams.css` -> `time-picker.css` -> `team-preferences.css` -> `custom-dropdown.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `pages/teams-settings.html`: `theme.css` -> `background.css` -> `chrome.css` -> `popup.css` -> `teams-settings.css` -> `team-preferences.css` -> `custom-dropdown.css` -> `dark-theme.css` -> `responsive-chrome.css`
- `admin/index.html`: `background.css` -> `admin.css` (`admin.css` `@import`s `../frontend/css/theme.css`)

**Drift from `DESIGN_SYSTEM.md`:**
- `demo.css` (566 lines) and `quick-add.css` (162 lines) were not in the `DESIGN_SYSTEM.md` file map.
- `pages/setup.html` also loads `builder.css` and `quick-add.css`.
- `main.css` has a single `:root` block at `frontend/css/main.css:2-34` (plus a second `body::before` / legacy auth block); on Login/Signup `theme.css` loads after `main.css`, so `theme.css` wins for `--surface` (`#fff` vs `#f8f6fa`) and `--ease-out`, while `background.css` overrides `--bg`, `--text`, `--muted`, `--border`, `--glass`.

## 2. Duplicates & Conflicts

| Component | Selectors & Files | Differences | Runtime Winner | Canonical Form |
|---|---|---|---|---|
| Buttons | `.key*` (`theme.css`, `chrome.css`, `dashboard.css`, `landing.css`, `admin.css`); `.btn-primary` (`builder.css:6`, `profile.css:68`, `dark-theme.css:361`); `.btn-danger` (`profile.css:93`); `.custom-modal-btn.*` (`popup.css`) | Different heights (34-54px), radii (10/12/14px), shadows, and save-green recipes | Last loaded page/theme file; `dark-theme.css` overrides via `:is(...)` + `!important` | `components/buttons.css`: `.key` (`sm`, `icon`, `primary`, `lav`, `danger`, `success`, `warning`), `.btn-primary` aliased to `.key.primary` |
| Form fields & labels | `.field` (`theme.css:256`); `main.css`, `auth.css`, `profile.css`, `teams.css`, `teams-settings.css`, `admin.css` | Label sizes 10-15px; border radii 8-14px; inset fill vs white fill | Page CSS or `dark-theme.css` | `components/forms.css`: `.field` contract with `--radius-control` (12px) and `--control-h` (44px) |
| Custom dropdown | `custom-dropdown.css`, `teams.css`, `dark-theme.css` | `teams.css` and `dark-theme.css` override colors/radii with `!important` | `dark-theme.css` / `teams.css` | `components/custom-dropdown.css` reading tokens |
| Time picker | `time-picker.css` (41 lines), `dark-theme.css` | 9 `!important` rules in `time-picker.css`; `outline: none` at `:4` | `time-picker.css` / `dark-theme.css` | `components/time-picker.css` tokenized, preserving `:focus-visible` |
| Dialogs / popups | `popup.css`, `auth.css`, `profile.css`, `team-preferences.css`, `teams.css`, `teams-settings.css`, `chrome.css` | Custom overlay vs native `<dialog>`; mixed radii (16-24px) | `popup.css` / `dark-theme.css` / `responsive-chrome.css` | `components/dialogs.css` (`--radius-dialog: 18px`, `--overlay`, `--popup-shadow`) |
| Surfaces & cards | `.card`, `.well` (`theme.css`), `.login-card` (`main.css`, `auth.css`), `.admin-card` (`admin.css`), page panels | Mixed radii (12-28px), borders, shadows | Page CSS / `dark-theme.css` | `components/surfaces.css` (`--radius-card: 16px`, `--surface`, `--surface-raised`, `--surface-inset`) |
| Header / footer / nav | `chrome.css`, `responsive-chrome.css`, `background.css`, `auth.css` | Transparent vs glass; `100vh` shell min-heights | `responsive-chrome.css` | `components/navigation.css` + `chrome.css` / `responsive-chrome.css` |
| Toasts & validation | `popup.css`, `teams.css`, `admin.css`, `auth.css` | Independent status colors & border treatments | Page CSS | `components/feedback.css` using `--status-*` tokens |

## 3. Dead CSS Candidates (Verified Against HTML & JS)

All 38 candidates from `DESIGN_SYSTEM.md` §8 returned **0 literal matches** across all 13 HTML pages and all JS files in `frontend/scripts/` and `admin/`:
- **Keep (utility)**: `.sr-only` (`time-picker.css` — move to `base.css` as standard visually-hidden utility).
- **Remove (confirmed 0 matches in HTML/JS)**:
  - `builder.css`: `.event-details`, `.smart-schedule-eyebrow`, `.smart-schedule-hint`, `.smart-schedule-model-label`
  - `chrome.css`: `.app-header`, `.brand-mark`, `.brand-name`, `.header-button`, `.sfv-inline`
  - `custom-dropdown.css`, `teams.css`: `.team-day-control`
  - `landing.css`: `.hero-title`, `.hero-copy`, `.hero-center`, `.hero-actions`, `.hero-btn-ghost`, `.hero-btn-primary`, `.hero-kicker`, `.hero-subtitle`
  - `main.css`: `.btn-add`, `.landing-buttons`, `.page-header`, `.social`
  - `plotter.css`: `.color-input-wrapper`, `.hex-text`, `.overwrite-option`, `.reset-field`
  - `profile.css`: `.pf-grid`, `.profile-container-two-col`, `.pf-stack`, `.profile-step-kicker`
  - `teams-settings.css`: `.settings-person-actions`
  - `team-preferences.css`, `dark-theme.css`: `.team-dialog-mark`
  - `admin.css`: `.admin-chart-grid`, `.admin-lower-grid`, `.admin-skeleton-health`, `.admin-skeleton-kpis`, `.admin-skeleton-table`

## 4. `!important` Classification (957 total)

- **Dark theme selector repaints (701 in `dark-theme.css`)**: Mostly category (a) beating Light component/page selectors because components hardcode hex/rgba colors instead of reading tokens.
- **Page overrides (105 in `teams.css`, 25 in `builder.css`, 25 in `main.css`, 18 in `teams-settings.css`, 16 in `auth.css`, 15 in `responsive-chrome.css`)**: Mix of (a) specificity fights and (b) overriding inline/JS styles (`display: none`, mobile dialog sizing).
- **Legitimate (keep)**: `[hidden] { display: none !important; }` and `prefers-reduced-motion` animation/transition resets.

## 5. Tokens, Scales & Undefined Variables

- **Undefined CSS vars**: `--header-fg` (1 fallback use), `--top` (1 use in `dashboard.css` `.tool` — dead/unassigned), plus 7 intentional runtime JS vars (`--i`, `--panel-top`, `--panel-hours`, `--swatch-color`, `--block-font-scale`, `--team-member-count`, `--member-timeline-height`).
- **Radii**: 45 distinct `border-radius` expressions; `12px` (64), `10px` (29), `14px` (26), `999px` (21), `11px` (18), `16px` (14), `18px` (11), `8px` (8), `24px` (7). Canonical scale: `8px / 12px / 16px / 18px / 999px`.
- **Breakpoints**: 18 distinct `max/min-width` values (`600px` ×21, `720px` ×7, `560px` ×6, `520px` ×6, `800px` ×6, `1080px` ×5, `380px` ×3, etc.). Canonical scale: `1080px / 800px / 600px / 380px`.
- **z-index literals**: Values `0, 1, 2, 3, 4, 5, 10, 20, 25, 30, 40, 50, 90, 100, 110` used alongside `--z-*` tokens.
- **Duplicate `@keyframes`**: `drop` (5 files: `builder.css:732`, `dashboard.css:217`, `landing.css:685`, `plotter.css:754`, `admin.css:205`), `drawX`/`drawY`/`shimmer` (`background.css` & `landing.css`), `buttonTapFeedback` (`landing.css:890` & `theme.css:455`).
- **Duplicate `@font-face`**: Declared in both `background.css:1-3` and `landing.css:1-3`.

## 6. Accessibility & State Gaps

- **`outline: none` / `outline: 0` (10 occurrences)**:
  - `auth.css:562`, `builder.css:203`, `chrome.css:394`, `custom-dropdown.css:290`, `dark-theme.css:787`, `dark-theme.css:903`, `main.css:286,305,318`, `time-picker.css:4`.
- **`100vh` without `100dvh` fallback (13 occurrences)**: `chrome.css:303`, `landing.css:24`, `main.css:42,64`, `popup.css:38,54`, `teams.css:184,191,217,765,915`, `theme.css:83,107`.
- **`prefers-reduced-motion`**: Present in 11 files, missing in `builder.css`, `plotter.css`, `auth.css`, `popup.css`, `custom-dropdown.css`, `time-picker.css`, `dashboard.css`, `quick-add.css`.

## 7. Inline `style=""` Attributes (35 total)

- **Runtime geometry / data (keep)**: `pages/plotter.html` ×27 (`--swatch-color:#...`), `style="position:absolute"` on hidden SVG defs ×5 (`builder.html`, `forgot-password.html`, `home.html`, `plotter.html`, `teams.html`).
- **Conditional visibility (keep or use `[hidden]`)**: `forgot-password.html:59`, `signup.html:89` (`display:none`).
- **Paint/spacing (move to CSS)**: `pages/teams.html:398` (`style="margin:0"`).

## 8. Findings Summary

| ID | Finding | Files | Severity | Fix type | Phase |
|---|---|---|---|---|---|
| A1 | Conflicting `:root` palettes (`main.css`, `background.css`, `landing.css`, `profile.css`) | `main.css`, `theme.css`, `background.css`, `landing.css`, `profile.css` | High | Token | Phase 3 |
| A2 | `.btn-primary` defined 3 times + `.key` + `.custom-modal-btn` | `theme.css`, `builder.css`, `profile.css`, `popup.css`, `admin.css` | High | Dedupe | Phase 3 |
| A3 | 701 `!important` in `dark-theme.css` repainting Light-hardcoded components | `dark-theme.css`, all component CSS | High | Token | Phase 5 |
| A4 | 10 `outline: none/0` rules without consistent `:focus-visible` ring | `auth.css`, `builder.css`, `chrome.css`, `custom-dropdown.css`, `dark-theme.css`, `main.css`, `time-picker.css` | High | A11y | Phase 3 |
| A5 | 37 confirmed-dead selectors across 11 files | `builder.css`, `chrome.css`, `landing.css`, `main.css`, `plotter.css`, `profile.css`, `teams.css`, `teams-settings.css`, `team-preferences.css`, `admin.css` | Medium | Delete | Phase 5 |
| A6 | Non-canonical radii (6-28px) and breakpoints (18 values) | All CSS | Medium | Token | Phase 3-5 |
| A7 | Duplicate `@font-face` and `@keyframes` (`drop`, `shimmer`, `buttonTapFeedback`) | `background.css`, `landing.css`, `theme.css`, `builder.css`, `dashboard.css`, `plotter.css`, `admin.css` | Low | Dedupe | Phase 3-4 |
| A8 | `100vh` without `100dvh` on mobile shells/modals | `chrome.css`, `landing.css`, `main.css`, `popup.css`, `teams.css`, `theme.css` | Medium | A11y | Phase 3-4 |
