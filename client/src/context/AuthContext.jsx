import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

import api, {
  setAccessToken,
  refreshAccessToken
} from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session after browser refresh.
  const restoreSession = useCallback(async () => {
    try {
      const data = await refreshAccessToken();

      setUser(data.user);

      return data.user;
    } catch (error) {
      setAccessToken(null);
      setUser(null);

      return null;
    }
  }, []);

  // Initialize authentication.
  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      const restoredUser = await restoreSession();

      if (active) {
        setUser(restoredUser);
        setLoading(false);
      }
    };

    initializeAuth();

    return () => {
      active = false;
    };
  }, [restoreSession]);

  // Login.
  const login = useCallback(async (credentials) => {
    const { data } = await api.post("/auth/login", credentials);

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data.user;
  }, []);

  // Register.
  const register = useCallback(async (details) => {
    const { data } = await api.post("/auth/register", details);

    setAccessToken(data.accessToken);
    setUser(data.user);

    return data.user;
  }, []);

  // Logout.
  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    restoreSession
  }), [
    user,
    loading,
    login,
    register,
    logout,
    restoreSession
  ]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}