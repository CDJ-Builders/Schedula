import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { ProtectedRoute, PublicOnlyRoute } from '../features/auth/RouteGuards';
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
const HomePage = lazy(async () => {
  const mod = await import('../features/home/HomePage');
  return { default: mod.HomePage };
});
const SetupPage = lazy(async () => {
  const mod = await import('../features/setup/SetupPage');
  return { default: mod.SetupPage };
});
const BuilderPage = lazy(async () => {
  const mod = await import('../features/builder/BuilderPage');
  return { default: mod.BuilderPage };
});
const PlotterPage = lazy(async () => {
  const mod = await import('../features/plotter/PlotterPage');
  return { default: mod.PlotterPage };
});
const TeamsPage = lazy(async () => {
  const mod = await import('../features/teams/TeamsPage');
  return { default: mod.TeamsPage };
});
const TeamSettingsPage = lazy(async () => {
  const mod = await import('../features/teams/TeamSettingsPage');
  return { default: mod.TeamSettingsPage };
});
const ProfilePage = lazy(async () => {
  const mod = await import('../features/profile/ProfilePage');
  return { default: mod.ProfilePage };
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
            <Route
              path="/home"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/setup"
              element={
                <ProtectedRoute>
                  <SetupPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/builder"
              element={
                <ProtectedRoute>
                  <BuilderPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/plotter"
              element={
                <ProtectedRoute>
                  <PlotterPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teams"
              element={
                <ProtectedRoute>
                  <TeamsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teams/settings"
              element={
                <ProtectedRoute>
                  <TeamSettingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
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
