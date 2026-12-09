import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '../context/ThemeContext';
import { LandingPage } from '../features/landing/LandingPage';
import { useDocumentTitle } from './useDocumentTitle';

const UiKitPage = import.meta.env.DEV
  ? lazy(async () => {
      const mod = await import('../features/dev/UiKitPage');
      return { default: mod.UiKitPage };
    })
  : null;

function NotFoundPage() {
  useDocumentTitle('404 — Schedula', true);
  return (
    <main>
      <h1>Page Not Found</h1>
    </main>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        {UiKitPage ? (
          <Route
            path="/dev/ui-kit"
            element={
              <Suspense fallback={<p>Loading...</p>}>
                <UiKitPage />
              </Suspense>
            }
          />
        ) : null}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ThemeProvider>
  );
}
