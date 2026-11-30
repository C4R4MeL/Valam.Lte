"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { mockUsers } from "@/lib/mock-users";
import type { AuthResult, RegisterData, StoredUser, User } from "@/types/auth";

const AUTH_STORAGE_KEY = "valam_auth";
const USERS_STORAGE_KEY = "valam_users";

type AuthContextValue = {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => AuthResult;
  register: (data: RegisterData) => AuthResult;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function toPublicUser(account: StoredUser): User {
  return {
    id: account.id,
    nama: account.nama,
    email: account.email,
    role: account.role,
    ...(account.perusahaan ? { perusahaan: account.perusahaan } : {}),
  };
}

function readStoredUsers(): StoredUser[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function readAuthSession(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "id" in parsed &&
      "nama" in parsed &&
      "email" in parsed &&
      "role" in parsed
    ) {
      return parsed as User;
    }
    return null;
  } catch {
    return null;
  }
}

function getAllUsers(): StoredUser[] {
  const registered = readStoredUsers();
  const seedEmails = new Set(mockUsers.map((u) => u.email.toLowerCase()));
  const uniqueRegistered = registered.filter((u) => !seedEmails.has(u.email.toLowerCase()));
  return [...mockUsers, ...uniqueRegistered];
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setUser(readAuthSession());
    setIsLoading(false);
  }, []);

  const persistSession = useCallback((nextUser: User | null) => {
    setUser(nextUser);
    if (typeof window === "undefined") return;
    if (nextUser) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, []);

  const login = useCallback(
    (email: string, password: string): AuthResult => {
      const normalizedEmail = email.trim().toLowerCase();
      const matched = getAllUsers().find(
        (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
      );

      if (!matched) {
        return { ok: false, error: "Email atau kata sandi salah." };
      }

      const publicUser = toPublicUser(matched);
      persistSession(publicUser);
      return { ok: true, user: publicUser };
    },
    [persistSession]
  );

  const register = useCallback(
    (data: RegisterData): AuthResult => {
      const normalizedEmail = data.email.trim().toLowerCase();
      const existing = getAllUsers().some(
        (u) => u.email.toLowerCase() === normalizedEmail
      );

      if (existing) {
        return { ok: false, error: "Email sudah terdaftar." };
      }

      const perusahaan = data.perusahaan?.trim();
      const newAccount: StoredUser = {
        id: `user-${Date.now()}`,
        nama: data.nama.trim(),
        email: normalizedEmail,
        role: data.role,
        ...(perusahaan ? { perusahaan } : {}),
        password: data.password,
      };

      if (typeof window !== "undefined") {
        const registered = readStoredUsers();
        window.localStorage.setItem(
          USERS_STORAGE_KEY,
          JSON.stringify([...registered, newAccount])
        );
      }

      const publicUser = toPublicUser(newAccount);
      persistSession(publicUser);
      return { ok: true, user: publicUser };
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    persistSession(null);
  }, [persistSession]);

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
