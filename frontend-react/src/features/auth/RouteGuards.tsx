import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { validateNextPath } from './validateNext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <div role="status" aria-live="polite">Checking session...</div>;
  }

  if (status !== 'authenticated') {
    const next = encodeURIComponent(`${location.pathname}${location.search}`);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return <>{children}</>;
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <div role="status" aria-live="polite">Checking session...</div>;
  }

  if (status === 'authenticated') {
    const params = new URLSearchParams(location.search);
    const target = validateNextPath(params.get('next'), '/home');
    return <Navigate to={target} replace />;
  }

  return <>{children}</>;
}
