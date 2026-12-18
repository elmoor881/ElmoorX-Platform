"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, clearToken, getToken, setToken } from "./api";
import type { User } from "./types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string, phone?: string) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
  updateUser: (u: User | ((prev: User | null) => User | null)) => void;
}

const Ctx = createContext<AuthCtx>({
  user: null,
  loading: true,
  login: async () => {
    throw new Error("AuthProvider missing");
  },
  register: async () => {
    throw new Error("AuthProvider missing");
  },
  logout: () => {},
  refresh: async () => {},
  updateUser: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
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
    window.addEventListener("elmoorx:logout", onLogout);
    return () => window.removeEventListener("elmoorx:logout", onLogout);
  }, [refresh]);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<{ token: string; user: User }>("/api/auth/login", {
      method: "POST",
      body: { email, password },
    });
    setToken(data.token);
    setUser(data.user);
    window.dispatchEvent(new Event("elmoorx:login"));
    return data.user;
  }, []);

  const register = useCallback(async (name: string, email: string, password: string, phone = "") => {
    const data = await api<{ token: string; user: User }>("/api/auth/register", {
      method: "POST",
      body: { name, email, password, phone },
    });
    setToken(data.token);
    setUser(data.user);
    window.dispatchEvent(new Event("elmoorx:login"));
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    window.dispatchEvent(new Event("elmoorx:logout"));
  }, []);

  const updateUser = useCallback((u: User | ((prev: User | null) => User | null)) => setUser(u), []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refresh, updateUser }),
    [user, loading, login, register, logout, refresh, updateUser]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
