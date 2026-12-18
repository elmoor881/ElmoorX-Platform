"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, clearToken, getToken } from "./api";
import type { User } from "./types";

interface AdminCtx {
  user: User | null;
  loading: boolean;
  logout: () => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AdminCtx>({
  user: null,
  loading: true,
  logout: () => {},
  refresh: async () => {},
});

export function AdminProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api<{ user: User }>("/api/me");
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const onLogout = () => setUser(null);
    const onLogin = () => {
      refresh();
    };
    window.addEventListener("elmoorx:logout", onLogout);
    window.addEventListener("elmoorx:login", onLogin);
    return () => {
      window.removeEventListener("elmoorx:logout", onLogout);
      window.removeEventListener("elmoorx:login", onLogin);
    };
  }, [refresh]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    window.dispatchEvent(new Event("elmoorx:logout"));
  }, []);

  const value = useMemo(() => ({ user, loading, logout, refresh }), [user, loading, logout, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAdmin() {
  return useContext(Ctx);
}
