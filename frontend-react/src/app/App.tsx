import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicOnlyRoute } from '../features/auth/RouteGuards';
import { LandingPage } from '../features/landing/LandingPage';
import { ErrorBoundary } from './ErrorBoundary';
import { NotFoundPage } from './NotFoundPage';
import { AppProviders } from './providers';

const LoginPage = lazy(async () => {
  const mod = await import('../features/auth/LoginPage');
  return { default: mod.LoginPage };
});
const SignupPage = lazy(async () => {
  const mod = await import('../features/auth/SignupPage');
  return { default: mod.SignupPage };
});
const ForgotPasswordPage = lazy(async () => {
  const mod = await import('../features/auth/ForgotPasswordPage');
  return { default: mod.ForgotPasswordPage };
});
const UiKitPage = import.meta.env.DEV
  ? lazy(async () => {
      const mod = await import('../features/dev/UiKitPage');
      return { default: mod.UiKitPage };
    })
  : null;

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <Suspense fallback={<div role="status">Loading...</div>}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <LoginPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicOnlyRoute>
                  <SignupPage />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <PublicOnlyRoute>
                  <ForgotPasswordPage />
                </PublicOnlyRoute>
              }
            />
            {UiKitPage ? <Route path="/dev/ui-kit" element={<UiKitPage />} /> : null}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AppProviders>
    </ErrorBoundary>
  );
}
