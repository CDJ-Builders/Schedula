# Feature Parity Checklist

Every user-visible behaviour to preserve across the React migration.

## Global & Chrome
- [ ] Light / Dark theme toggle (`schedula-theme` key, pre-paint `theme-init.js`, `prefers-color-scheme` fallback if unset, `prefers-reduced-motion` support)
- [ ] Animated particle/grid background (`AnimatedBackground`) respecting `prefers-reduced-motion` and hidden tabs
- [ ] Shared Navbar (public/auth vs authenticated links, mobile bottom navigation bar, skip-to-content link)
- [ ] Universal Footer with Terms, Privacy Policy, and About modals
- [ ] Footer "Leave a Review" popup (logged-in users only, 600-character limit + live counter, `POST /api/reviews`)
- [ ] Input character/numeric limits (`inputLimits.ts` matching `inputLimits.js`: inline status, `aria-invalid`, submit lock when exceeded)
- [ ] Session expiry / idle-timeout handling & cross-tab logout sync

## Public Pages
- [ ] **Landing (`/`)**: Prerendered static HTML + SEO metadata (`title`, `description`, `canonical`, OG/Twitter tags); interactive schedule demo (`schedula_demo_v1` in `localStorage`, add/drag/reset sample blocks, client-only island)
- [ ] **Login (`/login`)**: Email + password validation, rate-limit/lockout messages, age attestation modal if `needsAgeAttestation`, `next` redirect validation
- [ ] **Signup (`/signup`)**: Email + password policy hints (6+ chars, upper, lower, number), age confirmation + Terms checkbox, 6-digit email verification PIN flow + resend cooldown + `localDevMode` devPin support
- [ ] **Forgot Password (`/forgot-password`)**: Request reset PIN, resend PIN, reset password with email + PIN + new password
- [ ] **NotFound (`*`)**: Safe 404 page with `noindex`

## Authenticated Pages
- [ ] **Home (`/home`)**: Greeting, saved schedules summary, three tool preview cards (Builder, Plotter, Teams)
- [ ] **Setup (`/setup`)**: Onboarding carousel, break preferences, back-to-back tolerance, time windows, Quick Add / Excel import if present
- [ ] **Builder (`/builder`)**: Course/event creation form, TimePicker, CustomDropdown, Quick Add modal (`wink-nlp` lazy-loaded), Excel import (`exceljs` lazy-loaded), Smart Schedule (`POST /api/schedules/:id/recommendations`), unsaved-changes guard, edit/delete events, schedule dock
- [ ] **Plotter (`/plotter`)**: Timetable grid (`plotterModel.ts`), block selection, drag/resize with snap math, block editor modal (colors, gradients, font family, modality), conflict indicator (`aria-live`), canvas background preference (`plotter-canvas-background`), PNG/PDF/Excel export (lazy-loaded `html2canvas` / `exceljs`, light-mode isolated export)
- [ ] **Teams (`/teams` & `/teams/settings`)**: Create/join team by code, Team View vs Member View, shared-schedule toggle & visibility details, block colors, proposals (create/accept/reject), Team Smart Schedule recommendations, member role management & leave/delete team
- [ ] **Profile (`/profile`)**: Display name & profile updates, preferences & availability grid, onboarding carousel replay, account deletion with full confirmation cascade

## Admin Portal (`/admin/*`)
- [ ] Separate bundle (`admin/index.html`) isolated from public chunks
- [ ] Access/role guard, 10s access-check timeout, 30s polling paused when tab hidden
- [ ] Dashboard KPIs, health/readiness, timeseries/breakdown charts, audit log, access log, error log, request metrics (paginated + date filters)
- [ ] Super-admin step-up password confirmation modal for role changes and maintenance actions
