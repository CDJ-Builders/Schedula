# Legacy Vendored Dependencies Inventory

Source: `frontend/vendor/README.md` and root `package.json`.

| Library | Version | License | Legacy Location & Loading | Target React Bundling |
|---|---|---|---|---|
| `exceljs` | `4.4.0` | MIT | `frontend/vendor/exceljs.min.js` (lazy-loaded script tag in `scheduleExcel.js`) | npm dependency, **dynamic `import('exceljs')` only** inside `src/lib/exporters/excelExporter.ts`. Never in entry/route chunks. |
| `html2canvas` | `1.4.1` | MIT | `frontend/vendor/html2canvas.min.js` (loaded via `<script>` in `pages/plotter.html`) | npm dependency, **dynamic `import('html2canvas')` only** inside `src/lib/exporters/imageExporter.ts`. Never in entry/route chunks. |
| `wink-nlp` | `2.4.0` | MIT | `frontend/vendor/wink-nlp.mjs` (lazy-loaded ESM in `quickAddParser.js`) | npm dependency, **dynamic `import('wink-nlp')` only** inside `src/lib/quickAddParser.ts`. Never in entry/route chunks. |
| `wink-eng-lite-web-model` | `1.8.1` | MIT | `frontend/vendor/wink-eng-lite-web-model.mjs` (lazy-loaded ESM in `quickAddParser.js`) | npm dependency, **dynamic `import('wink-eng-lite-web-model')` only** inside `src/lib/quickAddParser.ts`. Never in entry/route chunks. |
| `@fontsource-variable/bricolage-grotesque` | `5.2.6` | OFL-1.1 | Self-hosted `.woff2` files in `frontend/fonts/` | Self-hosted `.woff2` files in `frontend-react/public/fonts/` with `@font-face` (`font-display: swap`). |
