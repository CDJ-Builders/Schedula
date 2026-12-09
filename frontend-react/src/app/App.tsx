import { Route, Routes } from 'react-router-dom';
import { LandingPage } from '../features/landing/LandingPage';
import { useDocumentTitle } from './useDocumentTitle';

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
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
