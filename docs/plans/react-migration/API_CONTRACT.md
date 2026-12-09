# API Contract Inventory

Cross-checked against `backend/routes/*.js`. All paths are relative to `/api`.

## Auth (`/api`) — `backend/routes/auth.js`
| Method | Path | Auth | Request | Response | Caching / Rate Limit |
|---|---|---|---|---|---|
| `GET` | `/runtime-config` | Public | — | `{ localDevMode: boolean }` | `Cache-Control: no-store` |
| `POST` | `/signup` | Public | `{ email, password, ageConfirmed: true, termsAccepted: true }` | `200 { alreadySent, message, devPin? }` | `no-store`, `authAbuseLimiter` (10/15m) |
| `POST` | `/confirm-attestation` | Bearer (unattested allowed) | `{ ageConfirmed: true, termsAccepted: true }` | `200 { confirmed: true }` | — |
| `POST` | `/resend-signup-pin` | Public | `{ email }` | `200 { message, devPin? }` | `no-store`, `pinResendLimiter` (3/15m) |
| `POST` | `/verify-signup` | Public | `{ email, pin }` (6 digits) | `201 { user_id }` | `authAbuseLimiter` |
| `POST` | `/login` | Public | `{ email, password }` | `200 { token, refreshToken, needsAgeAttestation, user }` | `authAbuseLimiter` |
| `POST` | `/refresh` | Public (refresh token) | `{ refreshToken }` (Target: `HttpOnly` cookie + `X-CSRF-Token`) | `200 { token, refreshToken? }` | — |
| `POST` | `/logout` | Public (refresh token) | `{ refreshToken }` (Target: `HttpOnly` cookie + `X-CSRF-Token`) | `200 { message }` | — |
| `POST` | `/forgot-password` | Public | `{ email }` | `200 { message }` / `404 { error, exists: false }` | `pinResendLimiter` |
| `POST` | `/resend-reset-pin` | Public | `{ email }` | `200 { message }` | `pinResendLimiter` |
| `POST` | `/reset-password` | Public | `{ email, pin \| token, password }` | `200 { message }` | `authAbuseLimiter` |

## User & Preferences (`/api`) — `backend/routes/user.js`
| Method | Path | Auth | Request | Response | Caching |
|---|---|---|---|---|---|
| `DELETE` | `/user/profile` | Bearer (unattested allowed) | — | `200 { message }` | — |
| `GET` | `/user-session` | Bearer | — | `200 { user_id, name, email, access, role, ... }` | — |
| `PUT` | `/user/profile` | Bearer | Profile fields | `200 { message, user }` | — |
| `GET` | `/preferences` | Bearer | — | `200 Preferences` | `no-store, no-cache, must-revalidate, private` |
| `PUT` | `/preferences` | Bearer | Preferences payload | `200 Preferences` | `no-store, no-cache, must-revalidate, private` |

## Schedules & Events (`/api`) — `backend/routes/schedules.js`
| Method | Path | Auth | Request | Response | Caching / Rate Limit |
|---|---|---|---|---|---|
| `GET` | `/schedules?view=full\|weekly\|summary` | Bearer | — | `200 Schedule[]` or `304` | `Cache-Control: private, no-cache`, `Vary: Authorization`, `ETag` |
| `POST` | `/schedules` | Bearer | Schedule payload | `201 Schedule` | — |
| `PUT` | `/schedules/:scheduleId` | Bearer | Schedule payload | `200 Schedule` | — |
| `DELETE` | `/schedules/:scheduleId` | Bearer | — | `204` | — |
| `POST` | `/schedules/:scheduleId/recommendations` | Bearer | Recommendation request | `200 Recommendations` | `recommendationLimiter` (30/15m) |
| `GET` | `/schedules/:scheduleId/events` | Bearer | — | `200 Event[]` | — |
| `POST` | `/schedules/:scheduleId/events` | Bearer | Event payload | `201 Event` | — |
| `PUT` | `/events/:eventId` | Bearer | Event payload | `200 Event` | — |
| `DELETE` | `/events/:eventId` | Bearer | — | `204` | — |
| `GET` | `/events/conflicts` | Bearer | `?start_at=&end_at=&schedule_id=&event_id=` | `200 Conflict[]` | — |

## Teams (`/api`) — `backend/routes/teams.js`
| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `GET` | `/teams` | Bearer | — | `200 Team[]` |
| `POST` | `/teams` | Bearer | `{ name, ... }` | `201 Team` |
| `POST` | `/teams/join` | Bearer | `{ code }` | `200 Team` (`joinLimiter`) |
| `GET` | `/teams/:teamId` | Bearer | — | `200 TeamDetail` |
| `GET` | `/teams/:teamId/week` | Bearer | Query params | `200 TeamWeek` |
| `POST` | `/teams/:teamId/recommendations` | Bearer | Recommendation request | `200 Recommendations` (`teamRecommendationLimiter`) |
| `PUT` | `/teams/:teamId/shared-schedule` | Bearer | `{ scheduleId \| null }` | `200` |
| `PUT` | `/teams/:teamId/shared-schedule/details` | Bearer | Visibility settings | `200` |
| `PUT` | `/teams/:teamId` | Bearer | `{ name }` | `200` |
| `PUT` | `/teams/:teamId/block-colors` | Bearer | Block color map | `200` |
| `POST` | `/teams/:teamId/group-code` | Bearer | — | `200` |
| `GET` | `/teams/:teamId/preferences` | Bearer | — | `200` |
| `PUT` | `/teams/:teamId/members/:userId` | Bearer | `{ role }` | `200` |
| `DELETE` | `/teams/:teamId/members/:userId` | Bearer | — | `200` / `204` |
| `POST` | `/teams/:teamId/leave` | Bearer | — | `200` |
| `DELETE` | `/teams/:teamId` | Bearer | — | `200` / `204` |
| `POST` | `/teams/:teamId/proposals` | Bearer | Proposal payload | `201` |
| `POST` | `/teams/:teamId/proposals/:proposalId/responses` | Bearer | `{ response }` | `200` |

## Reviews (`/api`) — `backend/routes/reviews.js`
| Method | Path | Auth | Request | Response | Rate Limit |
|---|---|---|---|---|---|
| `POST` | `/reviews` | Bearer | `{ content }` (max 600 chars) | `201 { review: { id, created_at } }` | `reviewLimiter` (3/hr per user) |

## Admin (`/api/admin`) — `backend/routes/admin.js`
Protected by `adminNetworkGuard`, `adminLimiter` (120/15m), `authenticateToken`, and `requireRole(...)`.
| Method | Path | Extra Guard | Notes |
|---|---|---|---|
| `GET` | `/meta`, `/health`, `/dashboard`, `/stats/overview`, `/stats/timeseries`, `/stats/breakdown` | `requireRole` | Aggregate operational & stats endpoints |
| `GET` | `/users`, `/users/:id`, `/audit`, `/access-log`, `/logs/errors`, `/metrics/requests` | `requireRole`, `pageParams`, `validateDates` | Paginated operational/audit views |
| `PATCH` | `/access/users/:id/role` | `superAdmin`, `requireStepUp`, `stepUpLimiter` | Requires `{ password, role }` |
| `POST` | `/maintenance/prune-logs`, `/maintenance/clear-expired-sessions` | `superAdmin`, `requireStepUp`, `stepUpLimiter` | Requires `{ password }` |
