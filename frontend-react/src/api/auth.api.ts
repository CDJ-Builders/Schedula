import { z } from 'zod';
import { apiFetch } from './client';
import {
  LoginResponseSchema,
  MessageResponseSchema,
  RuntimeConfigSchema,
  SignupResponseSchema,
  VerifySignupResponseSchema,
  type LoginResponse,
} from './schemas/auth';

export const authApi = {
  getRuntimeConfig(signal?: AbortSignal) {
    return apiFetch('/runtime-config', {
      schema: RuntimeConfigSchema,
      noRefresh: true,
      signal,
    });
  },
  login(email: string, password: string): Promise<LoginResponse> {
    return apiFetch('/login', {
      method: 'POST',
      body: { email, password },
      schema: LoginResponseSchema,
      credentials: 'include',
      noRefresh: true,
    });
  },
  signup(body: { email: string; password: string; ageConfirmed: boolean; termsAccepted: boolean }) {
    return apiFetch('/signup', {
      method: 'POST',
      body,
      schema: SignupResponseSchema,
      noRefresh: true,
    });
  },
  resendSignupPin(email: string) {
    return apiFetch('/resend-signup-pin', {
      method: 'POST',
      body: { email },
      schema: MessageResponseSchema.extend({ devPin: z.string().optional() }),
      noRefresh: true,
    });
  },
  verifySignup(email: string, pin: string) {
    return apiFetch('/verify-signup', {
      method: 'POST',
      body: { email, pin },
      schema: VerifySignupResponseSchema,
      noRefresh: true,
    });
  },
  confirmAttestation() {
    return apiFetch('/confirm-attestation', {
      method: 'POST',
      body: { ageConfirmed: true, termsAccepted: true },
      schema: z.object({ confirmed: z.boolean() }).passthrough(),
    });
  },
  logout() {
    return apiFetch('/logout', {
      method: 'POST',
      schema: MessageResponseSchema,
      credentials: 'include',
      includeCsrf: true,
      noRefresh: true,
    });
  },
  forgotPassword(email: string) {
    return apiFetch('/forgot-password', {
      method: 'POST',
      body: { email },
      schema: MessageResponseSchema,
      noRefresh: true,
    });
  },
  resendResetPin(email: string) {
    return apiFetch('/resend-reset-pin', {
      method: 'POST',
      body: { email },
      schema: MessageResponseSchema,
      noRefresh: true,
    });
  },
  resetPassword(body: { email: string; pin: string; password: string }) {
    return apiFetch('/reset-password', {
      method: 'POST',
      body,
      schema: MessageResponseSchema,
      noRefresh: true,
    });
  },
};
