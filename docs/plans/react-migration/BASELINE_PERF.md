# Baseline Performance & Visual Baselines (Step 0.5)

## Status
- **Legacy backend test suite:** Ran `npm test` in `backend/` on 2026-12-09 — **115/115 tests passing**.
- **Lighthouse & Visual Baselines:** Pending local legacy server + Playwright Docker baseline capture (will be executed in Phase 1 Step 1.4 alongside Playwright setup, using the legacy app before any cutover).

## Target Performance Budgets (Phase 7)
| Surface / Chunk | Budget (gzip) | Notes |
|---|---|---|
| Landing initial JS | ≤ 120 kB | Strictest budget; demo island lazy-loaded |
| Landing initial CSS | ≤ 30 kB | No layout shift from fonts or demo island |
| Per-route lazy chunk | ≤ 100 kB | `Home`, `Setup`, `Builder`, `Plotter`, `Teams`, `Profile` |
| Shared vendor chunk | ≤ 150 kB | `react-vendor`, `query` |
| Heavy libs (`exceljs`, `html2canvas`, `wink-*`) | 0 kB in entry/route chunks | Dynamic `import()` on user action only |
