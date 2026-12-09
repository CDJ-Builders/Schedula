import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import { ApiError } from '../../api/client';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { PublicLayout } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Dialog } from '../../components/ui/Dialog';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';
import { useAuth } from '../../context/AuthContext';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import styles from './AuthPage.module.css';
import { validateNextPath } from './validateNext';

export function LoginPage() {
  useDocumentTitle('Log In — Schedula', true);
  const { login, refreshSession } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [attestationOpen, setAttestationOpen] = useState(false);
  const [attesting, setAttesting] = useState(false);

  const nextTarget = validateNextPath(new URLSearchParams(location.search).get('next'), '/home');

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await login(email.trim(), password);
      if (res.needsAgeAttestation) {
        setAttestationOpen(true);
      } else {
        void navigate(nextTarget, { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to sign in. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAttestation = async () => {
    setAttesting(true);
    try {
      await authApi.confirmAttestation();
      await refreshSession();
      setAttestationOpen(false);
      void navigate(nextTarget, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm attestation.');
    } finally {
      setAttesting(false);
    }
  };

  return (
    <PublicLayout>
      <div className={styles.authWrap}>
        <Card surface="raised">
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.subtitle}>Sign in to view and manage your schedules.</p>

          {error ? <Toast kind="error" message={error} onDismiss={() => { setError(null); }} /> : null}

          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmit();
            }}
          >
            <Input
              label="Email"
              type="email"
              name="email"
              autoComplete="username"
              maxLength={INPUT_LIMITS.email}
              required
              value={email}
              onValueChange={(v) => {
                setEmail(v);
              }}
            />
            <Input
              label="Password"
              type="password"
              name="password"
              autoComplete="current-password"
              maxLength={INPUT_LIMITS.passwordMax}
              required
              value={password}
              onValueChange={(v) => {
                setPassword(v);
              }}
            />
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Signing in...' : 'Log In'}
            </Button>
          </form>

          <div className={styles.links}>
            <Link to="/forgot-password">Forgot password?</Link>
            <Link to="/signup">Create account</Link>
          </div>
        </Card>
      </div>

      <Dialog
        open={attestationOpen}
        onOpenChange={setAttestationOpen}
        title="Confirm Age & Terms"
        description="Please confirm that you are at least 18 years old and accept the updated Terms of Service to continue."
      >
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
          <Button
            variant="primary"
            disabled={attesting}
            onClick={() => {
              void handleConfirmAttestation();
            }}
          >
            {attesting ? 'Confirming...' : 'I Confirm (18+ & Accept Terms)'}
          </Button>
        </div>
      </Dialog>
    </PublicLayout>
  );
}
