# Legacy & Target Routes Inventory

| Legacy Path | Auth Requirement | Legacy Scripts Loaded | Target SPA Path | Rendering / Entry |
|---|---|---|---|---|
| `/` & `/index.html` | Public | `theme.js`, `popup.js`, `utils.js`, `footer.js`, `demo.js`, `background.js` | `/` | Public entry (`index.html`), **prerendered & hydrated** |
| `/404.html` | Public (`noindex`) | Inline styles only | `*` (`NotFound`) | Public SPA (`app.html`), `noindex` |
| `/pages/login.html` | Public-only (`noindex, nofollow`) | `theme.js`, `utils.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `inputLimits.js` | `/login` | Public SPA (`app.html`), `noindex` |
| `/pages/signup.html` | Public-only (`noindex, nofollow`) | `theme.js`, `utils.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `inputLimits.js` | `/signup` | Public SPA (`app.html`), `noindex` |
| `/pages/forgot-password.html` | Public-only (`noindex, nofollow`) | `theme.js`, `utils.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `inputLimits.js` | `/forgot-password` | Public SPA (`app.html`), `noindex` |
| `/pages/home.html` | Authenticated (`noindex, nofollow`) | `theme.js`, `utils.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `home.js` | `/home` | Public SPA (`app.html`), `noindex` |
| `/pages/setup.html` | Authenticated (`noindex, nofollow`) | `theme.js`, `utils.js`, `api.js`, `popup.js`, `scheduleExcel.js`, `quickAddExamples.js`, `quickAddParser.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `preferences.js`, `setup.js`, `customDropdown.js`, `inputLimits.js` | `/setup` | Public SPA (`app.html`), `noindex` |
| `/pages/builder.html` | Authenticated (`noindex, nofollow`) | `theme.js`, `utils.js`, `api.js`, `popup.js`, `scheduleExcel.js`, `quickAddExamples.js`, `quickAddParser.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `schedulesStore.js`, `schedules.js`, `customDropdown.js`, `timePicker.js`, `inputLimits.js` | `/builder` | Public SPA (`app.html`), `noindex` |
| `/pages/plotter.html` | Authenticated (`noindex, nofollow`) | `theme.js`, `html2canvas.min.js`, `utils.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `schedulesStore.js`, `customDropdown.js`, `plotterModel.js`, `plotter.js`, `inputLimits.js` | `/plotter` | Public SPA (`app.html`), `noindex` |
| `/pages/teams.html` | Authenticated (`noindex, nofollow`) | `theme.js`, `utils.js`, `api.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `schedulesStore.js`, `teamPreferences.js`, `teams.js`, `teamProposals.js`, `customDropdown.js`, `timePicker.js`, `inputLimits.js` | `/teams` | Public SPA (`app.html`), `noindex` |
| `/pages/teams-settings.html` | Authenticated (`noindex, nofollow`) | `theme.js`, `utils.js`, `api.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `teamPreferences.js`, `teamsSettings.js`, `customDropdown.js`, `inputLimits.js` | `/teams/settings` | Public SPA (`app.html`), `noindex` |
| `/pages/profile.html` | Authenticated (`noindex, nofollow`) | `theme.js`, `utils.js`, `api.js`, `popup.js`, `background.js`, `header.js`, `footer.js`, `auth.js`, `preferences.js`, `profile.js`, `customDropdown.js`, `inputLimits.js` | `/profile` | Public SPA (`app.html`), `noindex` |
| `/admin/` & `/admin/index.html` | Authenticated Admin (`noindex, nofollow`, `adminNetworkGuard`) | `utils.js`, `api.js`, `auth.js`, `session.js`, `admin.js`, `inputLimits.js` | `/admin/*` | **Separate Vite entry** (`admin/index.html`) |

## Legacy Redirects (Phase 8)
All legacy `.html` routes above will permanently redirect (preserving query strings) to their corresponding target SPA paths.
