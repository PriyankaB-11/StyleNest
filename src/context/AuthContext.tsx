import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { api, setApiAuthToken } from '../lib/api';
import type { OrderRecord, UserProfile } from '../types/store';

interface AuthContextValue {
  user: UserProfile | null;
  token: string | null;
  orders: OrderRecord[];
  hydratedWishlistIds: string[] | null;
  authReady: boolean;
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
  const [hydratedWishlistIds, setHydratedWishlistIds] = useState<string[] | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const applySession = useCallback(
    (nextToken: string, nextUser: UserProfile, nextOrders: OrderRecord[] = []) => {
      setApiAuthToken(nextToken);
      setToken(nextToken);
      setUser(nextUser);
      setOrders(nextOrders);
    },
    [],
  );

  useEffect(() => {
    let active = true;
    api
      .fetchMe()
      .then((res) => {
        if (!active) return;
        setUser(res.user);
        setOrders(res.orders || []);
        setHydratedWishlistIds(res.wishlistIds || []);
      })
      .catch(() => {
        if (!active) return;
        setApiAuthToken(null);
        setToken(null);
        setUser(null);
        setOrders([]);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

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
    const res = await api.fetchMe();
    setUser(res.user);
    setOrders(res.orders || []);
  }, []);

  const logout = useCallback(() => {
    setApiAuthToken(null);
    setToken(null);
    setUser(null);
    setOrders([]);
    setHydratedWishlistIds(null);
    void api.logout().catch(() => {});
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        orders,
        hydratedWishlistIds,
        authReady,
        isAuthenticated: Boolean(user),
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
