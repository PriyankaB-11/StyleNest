import { jsx } from "react/jsx-runtime";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";
import { api, setApiAuthToken } from "../lib/api";
const AuthContext = createContext(null);
function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [orders, setOrders] = useState([]);
  const [hydratedWishlistIds, setHydratedWishlistIds] = useState(null);
  const [logoutVersion, setLogoutVersion] = useState(0);
  const [authReady, setAuthReady] = useState(false);
  const applySession = useCallback(
    (nextToken, nextUser, nextOrders = [], nextWishlistIds = null) => {
      setApiAuthToken(nextToken);
      setToken(nextToken);
      setUser(nextUser);
      setOrders(nextOrders);
      if (nextWishlistIds !== null) {
        setHydratedWishlistIds(nextWishlistIds);
      }
    },
    []
  );
  useEffect(() => {
    let active = true;
    api.fetchSession().then((res) => {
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
    }).catch(() => {
      if (!active) return;
      setApiAuthToken(null);
      setToken(null);
      setUser(null);
      setOrders([]);
    }).finally(() => {
      if (active) setAuthReady(true);
    });
    return () => {
      active = false;
    };
  }, []);
  const login = useCallback(
    async (email, password) => {
      const res = await api.login({ email, password });
      const ids = res.wishlistIds || [];
      applySession(res.token, res.user, res.orders || [], ids);
      return { wishlistIds: ids };
    },
    [applySession]
  );
  const register = useCallback(
    async (name, email, password) => {
      const res = await api.register({ name, email, password });
      applySession(res.token, res.user, [], []);
    },
    [applySession]
  );
  const adminLogin = useCallback(
    async (email, password) => {
      const res = await api.adminLogin({ email, password });
      applySession(res.token, res.user, [], null);
    },
    [applySession]
  );
  const claimAdmin = useCallback(
    async (name, email, password) => {
      const res = await api.claimAdmin({ name, email, password });
      applySession(res.token, res.user, [], null);
    },
    [applySession]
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
    void api.logout().catch(() => {
    });
  }, []);
  return /* @__PURE__ */ jsx(
    AuthContext.Provider,
    {
      value: {
        user,
        token,
        orders,
        hydratedWishlistIds,
        logoutVersion,
        authReady,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        login,
        register,
        adminLogin,
        claimAdmin,
        refreshProfile,
        logout
      },
      children
    }
  );
}
function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
export {
  AuthProvider,
  useAuth
};
