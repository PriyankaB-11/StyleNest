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
  logoutVersion: number;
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
  const [logoutVersion, setLogoutVersion] = useState(0);
  const [authReady, setAuthReady] = useState(false);

  const applySession = useCallback(
    (
      nextToken: string,
      nextUser: UserProfile,
      nextOrders: OrderRecord[] = [],
      nextWishlistIds: string[] | null = null,
    ) => {
      setApiAuthToken(nextToken);
      setToken(nextToken);
      setUser(nextUser);
      setOrders(nextOrders);
      if (nextWishlistIds !== null) {
        setHydratedWishlistIds(nextWishlistIds);
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;
    api
      .fetchSession()
      .then((res) => {
        if (!active) return;
        if (res.authenticated && res.user) {
          setUser(res.user);
          setOrders(res.orders || []);
          setHydratedWishlistIds(res.wishlistIds || []);
        } else {
          setApiAuthToken(null);
          setToken(null);
          setUser(null);
          setOrders([]);
        }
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
      const ids = res.wishlistIds || [];
      applySession(res.token, res.user, res.orders || [], ids);
      return { wishlistIds: ids };
    },
    [applySession],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.register({ name, email, password });
      applySession(res.token, res.user, [], []);
    },
    [applySession],
  );

  const adminLogin = useCallback(
    async (email: string, password: string) => {
      const res = await api.adminLogin({ email, password });
      applySession(res.token, res.user, [], null);
    },
    [applySession],
  );

  const claimAdmin = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.claimAdmin({ name, email, password });
      applySession(res.token, res.user, [], null);
    },
    [applySession],
  );

  const refreshProfile = useCallback(async () => {
    const res = await api.fetchMe();
    setUser(res.user);
    setOrders(res.orders || []);
    setHydratedWishlistIds(res.wishlistIds || []);
  }, []);

  const logout = useCallback(() => {
    setApiAuthToken(null);
    setToken(null);
    setUser(null);
    setOrders([]);
    setHydratedWishlistIds(null);
    setLogoutVersion((v) => v + 1);
    void api.logout().catch(() => {});
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        orders,
        hydratedWishlistIds,
        logoutVersion,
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
