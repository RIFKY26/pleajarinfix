"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Role = "teacher" | "parent";

export type AuthUser = {
  role: Role;
  name: string;
  email: string;
};

type DemoAccount = AuthUser & {
  password: string;
  label: string;
  detail: string;
};

export const DEMO_ACCOUNTS: Record<Role, DemoAccount> = {
  teacher: {
    role: "teacher",
    name: "Bu Rina",
    email: "rina@pelajarin.id",
    password: "guru123",
    label: "Guru Matematika",
    detail: "SMA 11 · 3 kelas · 96 siswa",
  },
  parent: {
    role: "parent",
    name: "Pak Andi",
    email: "andi@pelajarin.id",
    password: "ortu123",
    label: "Orang tua",
    detail: "2 anak tertaut · Raka & Nadia",
  },
};

type LoginResult = { ok: true } | { ok: false; error: string };

type AuthContextValue = {
  user: AuthUser | null;
  mounted: boolean;
  login: (role: Role, email: string, password: string) => LoginResult;
  logout: () => void;
};

const STORAGE_KEY = "pelajarin:auth:v1";

const AuthContext = createContext<AuthContextValue | null>(null);

function readSession(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (
      (parsed.role === "teacher" || parsed.role === "parent") &&
      typeof parsed.name === "string" &&
      typeof parsed.email === "string"
    ) {
      return { role: parsed.role, name: parsed.name, email: parsed.email };
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setUser(readSession());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      if (user) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // ignore storage restrictions
    }
  }, [user, mounted]);

  const login = useCallback<AuthContextValue["login"]>((role, email, password) => {
    const account = DEMO_ACCOUNTS[role];
    const normalized = email.trim().toLowerCase();
    if (!normalized || !password) {
      return { ok: false, error: "Email dan password wajib diisi." };
    }
    if (normalized !== account.email) {
      return { ok: false, error: `Akun ${role === "teacher" ? "guru" : "orang tua"} tidak ditemukan.` };
    }
    if (password !== account.password) {
      return { ok: false, error: "Password salah. Gunakan akun demo yang tersedia." };
    }
    setUser({ role: account.role, name: account.name, email: account.email });
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, mounted, login, logout }),
    [user, mounted, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
