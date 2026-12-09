# Technical Debt & Future Evaluations

| Area | Note | Phase Logged |
|---|---|---|
| Image Exporter | Currently uses `html2canvas@1.4.1` for parity with legacy Plotter export. Evaluate migrating to `html-to-image` for smaller bundle size and better CSS fidelity. | Phase 3 (Step 3.6) |
| Legacy Dual-Run Parity | `src/lib/parity.test.ts` compares legacy JS modules against new TS modules; remove in Phase 8 cleanup. | Phase 3 (Step 3.6) |
| Plotter Legacy Test Mismatch | Existing `backend/test/plotterModel.test.js` passes in `backend/` (117/117). | Phase 0 |
