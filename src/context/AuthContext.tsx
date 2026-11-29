import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { api, setApiAuthToken } from '../lib/api';
import type { OrderRecord, UserProfile } from '../types/store';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  orders: OrderRecord[];
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<{ wishlistIds: string[] }>;
  register: (name: string, email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  claimAdmin: (name: string, email: string, password: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  const applySession = useCallback(
    (nextToken: string, nextUser: UserProfile, nextOrders: OrderRecord[] = []) => {
      setApiAuthToken(nextToken);
      setToken(nextToken);
      setUser(nextUser);
      setOrders(nextOrders);
    },
    [],
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login({ email, password });
      applySession(res.token, res.user, res.orders || []);
      return { wishlistIds: res.wishlistIds || [] };
    },
    [applySession],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.register({ name, email, password });
      applySession(res.token, res.user, []);
    },
    [applySession],
  );

  const adminLogin = useCallback(
    async (email: string, password: string) => {
      const res = await api.adminLogin({ email, password });
      applySession(res.token, res.user, []);
    },
    [applySession],
  );

  const claimAdmin = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.claimAdmin({ name, email, password });
      applySession(res.token, res.user, []);
    },
    [applySession],
  );

  const refreshProfile = useCallback(async () => {
    if (!token) return;
    const res = await api.fetchMe();
    setUser(res.user);
    setOrders(res.orders || []);
  }, [token]);

  const logout = useCallback(() => {
    setApiAuthToken(null);
    setToken(null);
    setUser(null);
    setOrders([]);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        orders,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        login,
        register,
        adminLogin,
        claimAdmin,
        refreshProfile,
        logout,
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
