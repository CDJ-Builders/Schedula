import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

export const ADMIN_BUNDLE_MARKER = '__SCHEDULA_ADMIN_ONLY_BUNDLE__';

function AdminApp() {
  return (
    <main data-admin-marker={ADMIN_BUNDLE_MARKER}>
      <h1>Schedula Admin</h1>
    </main>
  );
}

const adminRoot = document.getElementById('admin-root');
if (!adminRoot) {
  throw new Error('Admin root element #admin-root not found');
}

createRoot(adminRoot).render(
  <StrictMode>
    <BrowserRouter basename="/admin">
      <Routes>
        <Route path="*" element={<AdminApp />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
