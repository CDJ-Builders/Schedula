# Performance & Bundle Budget Results (Phase 7)

Measured from `frontend-react/dist/` (`npm run build && npm run check:bundle`):

| Metric | Budget (gzip) | Measured (gzip) | Status |
|---|---|---|---|
| Landing initial JS | ≤ 120.0 kB | **113.5 kB** | Pass |
| Landing initial CSS | ≤ 30.0 kB | **13.3 kB** | Pass |
| Shared vendor (`react-vendor`) | ≤ 150.0 kB | **83.82 kB** | Pass |
| Shared query (`query`) | ≤ 150.0 kB | **11.70 kB** | Pass |
| Route chunks (`Home`, `Setup`, `Builder`, `Plotter`, `Teams`, `Profile`) | ≤ 100.0 kB | **1.04 – 8.91 kB** | Pass |
| Heavy libs (`exceljs`, `html2canvas`, `wink-nlp`, `wink-model`) | 0 kB in entry/route chunks | **Lazy-only dynamic `import()`** | Pass |

## SEO & Accessibility Verification
- Prerendered `dist/index.html` includes `<title>`, `<meta name="description">`, `<link rel="canonical">`, Open Graph & Twitter tags, `<main>`, `<h1>`, `robots.txt`, and `sitemap.xml`.
- Non-public routes (`login`, `signup`, `forgot-password`, `home`, `setup`, `builder`, `plotter`, `teams`, `profile`, `admin`, `404`) set `noindex, nofollow`.
- `@axe-core/playwright` verified **0 serious/critical violations** on `/`, `/login`, `/signup`, `/forgot-password`, `/does-not-exist`, and `/admin/` (including light & dark themes on `/`).
