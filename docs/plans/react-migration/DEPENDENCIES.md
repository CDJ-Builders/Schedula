# Frontend React Dependencies Log

All packages in `frontend-react/package.json` are pinned via `.npmrc` (`save-exact=true`), bundled locally (zero runtime third-party network hosts), and audited via `npm audit`.

## React Version Choice
- **React 19** (`react` `19.2.x`, `react-dom` `19.2.x`): Latest stable React major officially supported by `react-router-dom` v7, `@tanstack/react-query` v5, `@testing-library/react` v16, and `@radix-ui/react-*`.

## Runtime Dependencies
| Package | Purpose | License | Runtime Network |
|---|---|---|---|
| `react`, `react-dom` | UI rendering & hydration | MIT | None |
| `react-router-dom` | Client-side routing & `/admin` basename router | MIT | None |
| `@tanstack/react-query` | Server-state caching & invalidation | MIT | None |
| `zod` | Runtime API response schema validation & TS inference | MIT | None |
| `@radix-ui/react-dialog` | Accessible Modal/Dialog primitive (focus trap, Escape, ARIA) | MIT | None |
| `@radix-ui/react-select` | Accessible Dropdown/Select primitive (keyboard nav, listbox) | MIT | None |
| `exceljs` (`4.4.0`) | Excel `.xlsx` import/export (dynamic `import()` only) | MIT | None |
| `html2canvas` (`1.4.1`) | Plotter PNG export (dynamic `import()` only) | MIT | None |
| `wink-nlp` (`2.4.0`), `wink-eng-lite-web-model` (`1.8.1`) | Quick Add NLP POS/stopword fallback (dynamic `import()` only) | MIT | None |

## Dev & Test Dependencies
| Package | Purpose | License |
|---|---|---|
| `vite`, `@vitejs/plugin-react` | Bundler, dev server, SSR prerender build | MIT |
| `typescript`, `@types/react`, `@types/react-dom` | Strict TypeScript typechecking | Apache-2.0 / MIT |
| `vitest`, `@vitest/coverage-v8`, `jsdom` | Unit/component test runner & coverage | MIT |
| `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom` | Component & accessibility testing | MIT |
| `msw` | API mocking in unit/integration tests | MIT |
| `@playwright/test`, `@axe-core/playwright` | E2E smoke, visual regression, & a11y checks | Apache-2.0 / MPL-2.0 |
| `eslint`, `typescript-eslint`, `eslint-plugin-react*`, `eslint-plugin-jsx-a11y`, `prettier` | Strict linting, boundary enforcement, formatting | MIT |
