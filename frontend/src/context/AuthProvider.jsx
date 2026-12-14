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
 * Holds the authenticated user in memory; the JWT is kept in an HttpOnly cookie.
 * Automatically clears state if the API rejects an existing token with 401.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => {});
    clearSession();
    setSession(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => setSession(null));
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(async (credentials) => {
    const data = await authApi.login(credentials);
    const session = { user: data.user };
    saveSession(session);
    setSession(session);
    return session;
  }, []);

  const register = useCallback(async (details) => {
    return authApi.register(details);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user || null,
      isAuthenticated: Boolean(session?.user),
      isAdmin: session?.user?.role === "ADMIN",
      login,
      register,
      logout,
    }),
    [session, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
