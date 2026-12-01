"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { AuthResult, RegisterData, User } from "@/types/auth";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (data: RegisterData) => Promise<AuthResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type ApiAuthPayload = {
  user?: User | null;
  error?: string;
};

async function postAuthRequest(
  url: string,
  payload: Record<string, unknown>
): Promise<AuthResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => ({}))) as ApiAuthPayload;

    if (!response.ok || !data.user) {
      return {
        ok: false,
        error: data.error ?? "Terjadi kesalahan saat memproses autentikasi.",
      };
    }

    return { ok: true, user: data.user };
  } catch {
    return {
      ok: false,
      error: "Tidak dapat terhubung ke server. Periksa koneksi Anda.",
    };
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (!response.ok) {
          if (active) setUser(null);
          return;
        }
        const data = (await response.json()) as ApiAuthPayload;
        if (active) {
          setUser(data.user ?? null);
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadSession();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const result = await postAuthRequest("/api/auth/login", { email, password });
      if (result.ok) {
        setUser(result.user);
      }
      return result;
    },
    []
  );

  const register = useCallback(
    async (data: RegisterData): Promise<AuthResult> => {
      const result = await postAuthRequest("/api/auth/register", data);
      if (result.ok) {
        setUser(result.user);
      }
      return result;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }
  return ctx;
}
