import { useCallback, useEffect, useMemo, useState } from "react";
import {
  authApi,
  clearSession,
  loadSession,
  saveSession,
  setUnauthorizedHandler,
} from "../api/client";
import { AuthContext } from "./authContext";

/**
 * Holds the authenticated user session and keeps it synced with localStorage.
 * Automatically clears state if the API rejects an existing token with 401.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());

  const logout = useCallback(() => {
    clearSession();
    setSession(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setSession(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    const next = { token: data.token, user: data.user };
    saveSession(next);
    setSession(next);
    return next;
  }, []);

  const register = useCallback(async (details) => {
    return authApi.register(details);
  }, []);

  const value = useMemo(
    () => ({
      token: session?.token || null,
      user: session?.user || null,
      isAuthenticated: Boolean(session?.token && session?.user),
      isAdmin: session?.user?.role === "ADMIN",
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
