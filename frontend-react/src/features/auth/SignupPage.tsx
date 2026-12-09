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
import { useAuth } from '../../context/AuthContext';
import { INPUT_LIMITS } from '../../lib/inputLimits';
import styles from './AuthPage.module.css';

export function SignupPage() {
  useDocumentTitle('Create Account — Schedula', true);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<'register' | 'verify'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [pin, setPin] = useState('');
  const [devPin, setDevPin] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSignup = async () => {
    setError(null);
    setStatusMsg(null);
    if (!ageConfirmed || !termsAccepted) {
      setError('You must confirm you are at least 18 years old and accept the Terms.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.signup({
        email: email.trim(),
        password,
        ageConfirmed: true,
        termsAccepted: true,
      });
      setDevPin(res.devPin ?? null);
      setStatusMsg(res.message);
      setStep('verify');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async () => {
    setError(null);
    setSubmitting(true);
    try {
      await authApi.verifySignup(email.trim(), pin.trim());
      await login(email.trim(), password);
      void navigate('/setup', { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Invalid verification PIN.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    try {
      const res = await authApi.resendSignupPin(email.trim());
      setDevPin(res.devPin ?? null);
      setStatusMsg(res.message);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to resend PIN.');
    }
  };

  return (
    <PublicLayout>
      <div className={styles.authWrap}>
        <Card surface="raised">
          <h1 className={styles.title}>
            {step === 'register' ? 'Create your account' : 'Verify your email'}
          </h1>
          <p className={styles.subtitle}>
            {step === 'register'
              ? 'Start building conflict-free weekly schedules.'
              : `Enter the 6-digit PIN sent to ${email}.`}
          </p>

          {error ? <Toast kind="error" message={error} onDismiss={() => { setError(null); }} /> : null}
          {statusMsg ? (
            <Toast kind="info" message={devPin ? `${statusMsg} (Dev PIN: ${devPin})` : statusMsg} />
          ) : null}

          {step === 'register' ? (
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                void handleSignup();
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
                autoComplete="new-password"
                minLength={INPUT_LIMITS.passwordMin}
                maxLength={INPUT_LIMITS.passwordMax}
                required
                value={password}
                onValueChange={(v) => {
                  setPassword(v);
                }}
              />
              <ul className={styles.policyList}>
                <li>At least 6 characters</li>
                <li>Includes uppercase, lowercase, and a number</li>
              </ul>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={ageConfirmed}
                  onChange={(e) => {
                    setAgeConfirmed(e.target.checked);
                  }}
                />
                <span>I confirm that I am at least 18 years old.</span>
              </label>

              <label className={styles.checkboxRow}>
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => {
                    setTermsAccepted(e.target.checked);
                  }}
                />
                <span>I accept the Schedula Terms of Service and Privacy Policy.</span>
              </label>

              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Creating account...' : 'Create Account'}
              </Button>
            </form>
          ) : (
            <form
              className={styles.form}
              onSubmit={(e) => {
                e.preventDefault();
                void handleVerify();
              }}
            >
              <Input
                label="6-digit Verification PIN"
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
              <Button type="submit" variant="primary" disabled={submitting}>
                {submitting ? 'Verifying...' : 'Verify & Continue'}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  void handleResend();
                }}
              >
                Resend PIN
              </Button>
            </form>
          )}

          <div className={styles.links}>
            <Link to="/login">Already have an account? Log In</Link>
          </div>
        </Card>
      </div>
    </PublicLayout>
  );
}
