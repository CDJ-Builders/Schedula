import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import '../styles/tokens.css';
import '../styles/base.css';
import { AdminDashboard } from './AdminDashboard';

const adminRoot = document.getElementById('admin-root');
if (!adminRoot) {
  throw new Error('Admin root element #admin-root not found');
}

createRoot(adminRoot).render(
  <StrictMode>
    <BrowserRouter basename="/admin">
      <Routes>
        <Route path="*" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
