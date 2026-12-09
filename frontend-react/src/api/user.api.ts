import { apiFetch } from './client';
import { MessageResponseSchema, UserSchema } from './schemas/auth';
import { PreferencesSchema, ProfileUpdateResponseSchema } from './schemas/user';

export const userApi = {
  getSession(signal?: AbortSignal) {
    return apiFetch('/user-session', { schema: UserSchema, signal });
  },
  updateProfile(body: Record<string, unknown>) {
    return apiFetch('/user/profile', {
      method: 'PUT',
      body,
      schema: ProfileUpdateResponseSchema,
    });
  },
  deleteProfile() {
    return apiFetch('/user/profile', {
      method: 'DELETE',
      schema: MessageResponseSchema,
    });
  },
  getPreferences(signal?: AbortSignal) {
    return apiFetch('/preferences', { schema: PreferencesSchema, signal });
  },
  updatePreferences(body: Record<string, unknown>) {
    return apiFetch('/preferences', {
      method: 'PUT',
      body,
      schema: PreferencesSchema,
    });
  },
};
