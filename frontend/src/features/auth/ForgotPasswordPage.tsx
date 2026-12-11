import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api/auth.api';
import { ApiError } from '../../api/client';
import { useDocumentTitle } from '../../app/useDocumentTitle';
import { PublicLayout } from '../../components/layout/AppShell';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Toast } from '../../components/ui/Toast';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import styles from './AuthPage.module.css';

export function ForgotPasswordPage() {
  useDocumentTitle('Reset Password — Schedula', true);
  const navigate = useNavigate();

  const [step, setStep] = useState<'request' | 'reset'>('request');
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRequest = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setStatusMsg(res.message);
      setStep('reset');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to send reset PIN.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await authApi.resetPassword({ email: email.trim(), pin: pin.trim(), password });
      void navigate('/login', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className={styles.authWrap}>
        <Card surface="raised">
          <h1 className={styles.title}>Reset your password</h1>
          <p className={styles.subtitle}>
            {step === 'request'
              ? 'Enter your account email to receive a password reset PIN.'
              : 'Enter the PIN from your email and choose a new password.'}
          </p>

          {error ? <Toast kind="error" message={error} onDismiss={() => { setError(null); }} /> : null}
          {statusMsg ? <Toast kind="info" message={statusMsg} /> : null}

          {step === 'request' ? (
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                void handleRequest();
              }}
            >
              <Input
                label="Email"
                type="email"
                autoComplete="username"
                maxLength={INPUT_LIMITS.email}
                required
                value={email}
                onValueChange={(v) => {
                  setEmail(v);
                }}
              />
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Reset PIN'}
              </Button>
            </form>
          ) : (
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                void handleReset();
              }}
            >
              <Input
                label="Reset PIN"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                required
                value={pin}
                onValueChange={(v) => {
                  setPin(v);
                }}
              />
              <Input
                label="New Password"
                type="password"
                autoComplete="new-password"
                minLength={INPUT_LIMITS.passwordMin}
                maxLength={INPUT_LIMITS.passwordMax}
                required
                value={password}
                onValueChange={(v) => {
                  setPassword(v);
                }}
              />
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Resetting...' : 'Reset Password'}
              </Button>
            </form>
          )}

          <div className={styles.links}>
            <Link to="/login">Back to Log In</Link>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
