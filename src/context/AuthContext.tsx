import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import { verifyPassword } from '@/lib/security';
import type { AppUser, Role } from '@/types';

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<AppUser>) => void;
  hasRole: (...roles: Role[]) => boolean;
  canModify: () => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = 'roopam_auth_user_id';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = useCallback(async (userId: string): Promise<AppUser | null> => {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return data as AppUser;
  }, []);

  useEffect(() => {
    (async () => {
      const storedId = sessionStorage.getItem(STORAGE_KEY);
      if (storedId) {
        const u = await fetchUser(storedId);
        if (u) setUser(u);
        else sessionStorage.removeItem(STORAGE_KEY);
      }
      setLoading(false);
    })();
  }, [fetchUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data, error } = await supabase
        .from('app_users')
        .select('*')
        .eq('email', email.toLowerCase().trim())
        .maybeSingle();

      if (error) return { ok: false, error: 'Unable to connect to the server. Please try again.' };
      if (!data) return { ok: false, error: 'Invalid email or password.' };

      const valid = await verifyPassword(password, (data as AppUser).password_hash);
      if (!valid) return { ok: false, error: 'Invalid email or password.' };

      if ((data as AppUser).status !== 'Active') {
        return { ok: false, error: 'This account has been deactivated. Contact an administrator.' };
      }

      const appUser = data as AppUser;
      sessionStorage.setItem(STORAGE_KEY, appUser.id);
      setUser(appUser);

      await supabase
        .from('app_users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', appUser.id);

      return { ok: true };
    },
    []
  );

  const loginAsGuest = useCallback(async () => {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('email', 'guest@demo.com')
      .maybeSingle();

    if (error || !data) return;
    const appUser = data as AppUser;
    sessionStorage.setItem(STORAGE_KEY, appUser.id);
    setUser(appUser);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const updateProfile = useCallback((updates: Partial<AppUser>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  }, []);

  const hasRole = useCallback(
    (...roles: Role[]) => (user ? roles.includes(user.role) : false),
    [user]
  );

  const canModify = useCallback(
    () => (user ? user.role === 'ADMIN' || user.role === 'STAFF' : false),
    [user]
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, login, loginAsGuest, logout, updateProfile, hasRole, canModify }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
