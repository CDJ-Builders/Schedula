import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '../api/auth.api';
import {
  readCsrfToken,
  refreshAccessToken,
  setAccessToken,
  setUnauthorizedHandler,
} from '../api/client';
import type { User } from '../api/schemas/auth';
import { userApi } from '../api/user.api';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous';

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  login: (email: string, password: string) => Promise<{ needsAgeAttestation: boolean }>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  setAuthenticatedUser: (user: User, token?: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const AUTH_CHANNEL_NAME = 'schedula-auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<User | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);

  const clearAuthLocal = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setStatus('anonymous');
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(clearAuthLocal);
    return () => {
      setUnauthorizedHandler(null);
    };
  }, [clearAuthLocal]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    channelRef.current = channel;
    channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
      const msgType = event.data.type;
      if (msgType === 'logout') {
        clearAuthLocal();
      } else if (msgType === 'login') {
        void (async () => {
          const token = await refreshAccessToken();
          if (token) {
            const sessionUser = await userApi.getSession().catch(() => null);
            if (sessionUser) {
              setUser(sessionUser);
              setStatus('authenticated');
            }
          }
        })();
      }
    };
    return () => {
      channel.close();
      channelRef.current = null;
    };
  }, [clearAuthLocal]);

  useEffect(() => {
    const controller = new AbortController();
    const isAborted = () => controller.signal.aborted;
    void (async () => {
      if (!readCsrfToken()) {
        setStatus('anonymous');
        setUser(null);
        return;
      }
      const token = await refreshAccessToken();
      if (isAborted()) return;
      if (!token) {
        setStatus('anonymous');
        setUser(null);
        return;
      }
      try {
        const sessionUser = await userApi.getSession();
        if (isAborted()) return;
        setUser(sessionUser);
        setStatus('authenticated');
      } catch {
        if (isAborted()) return;
        clearAuthLocal();
      }
    })();
    return () => {
      controller.abort();
    };
  }, [clearAuthLocal]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login(email, password);
    setAccessToken(res.token);
    setUser(res.user);
    setStatus('authenticated');
    channelRef.current?.postMessage({ type: 'login' });
    return { needsAgeAttestation: Boolean(res.needsAgeAttestation) };
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local state even if the network request fails.
    } finally {
      clearAuthLocal();
      channelRef.current?.postMessage({ type: 'logout' });
    }
  }, [clearAuthLocal]);

  const refreshSession = useCallback(async () => {
    const sessionUser = await userApi.getSession();
    setUser(sessionUser);
    setStatus('authenticated');
  }, []);

  const setAuthenticatedUser = useCallback((nextUser: User, token?: string) => {
    if (token) setAccessToken(token);
    setUser(nextUser);
    setStatus('authenticated');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        status,
        user,
        login,
        logout,
        refreshSession,
        setAuthenticatedUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
