"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { adminApi, getToken, setToken, type AdminUser } from "@/lib/admin/api";

type AuthState = {
  user: AdminUser | null;
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      if (getToken()) {
        try {
          const me = await adminApi<AdminUser>("/auth/me/");
          if (!cancelled) setUser(me);
        } catch {
          if (!cancelled) setUser(null);
        }
      }
      if (!cancelled) setReady(true);
    };
    check();
    const onLogout = () => setUser(null);
    window.addEventListener("etruck-admin-logout", onLogout);
    return () => {
      cancelled = true;
      window.removeEventListener("etruck-admin-logout", onLogout);
    };
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const res = await adminApi<{ token: string; user: AdminUser }>("/auth/login/", {
      body: { username, password },
      auth: false,
    });
    setToken(res.token);
    setUser(res.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminApi("/auth/logout/", { method: "POST" });
    } catch {
      // Token may already be gone; log out locally anyway.
    }
    setToken(null);
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, ready, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside AuthProvider");
  return ctx;
}
