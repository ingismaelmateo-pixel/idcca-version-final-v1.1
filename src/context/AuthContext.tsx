"use client";

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";

export interface AuthUser {
  id: number;
  memberId: number | null;
  username: string;
  email: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
  photoUrl: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (username: string, password: string, rememberMe?: boolean) => Promise<boolean>;
  register: (data: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<boolean>;
  refreshSession: () => Promise<AuthUser | null>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const STORAGE_KEY = "idcca_user_session";

type LightUser = Omit<AuthUser, "photoUrl">;

function toLightUser(user: AuthUser): LightUser {
  const { photoUrl, ...light } = user;
  void photoUrl;
  return light;
}

function safeSetItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    if (e instanceof DOMException && e.name === "QuotaExceededError") {
      try {
        localStorage.removeItem(key);
        localStorage.setItem(key, value);
      } catch {
        console.warn("No se pudo guardar el caché de sesión (localStorage lleno).");
      }
    } else {
      console.error("Error al guardar caché de usuario:", e);
    }
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const res = await fetch("/api/auth/me", {
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }

      const data = await res.json();
      if (data?.user) {
        setUser(data.user);
        safeSetItem(STORAGE_KEY, JSON.stringify(toLightUser(data.user)));
        return data.user as AuthUser;
      } else {
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
    } catch (error) {
      console.error("Error al revalidar sesión con el servidor:", error);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const cachedUser = localStorage.getItem(STORAGE_KEY);
        if (cachedUser) {
          const light: LightUser = JSON.parse(cachedUser);
          setUser({ ...light, photoUrl: null });
        }
      } catch (e) {
        console.error("Error al leer caché de usuario:", e);
      }
      void refreshSession();
    });
  }, [refreshSession]);

  const login = async (username: string, password: string, rememberMe = false) => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, rememberMe }),
    });

    if (!res.ok) {
      let errorMessage = "Error al iniciar sesión";
      try {
        const errorData = await res.json();
        errorMessage = errorData.error || errorMessage;
      } catch {
        errorMessage = `Error en el servidor (${res.status})`;
      }
      throw new Error(errorMessage);
    }

    const data = await res.json();
    const verifiedUser = await refreshSession();
    if (!verifiedUser) {
      setUser(null);
      localStorage.removeItem(STORAGE_KEY);
      throw new Error(
        "Tus credenciales son válidas, pero el navegador bloqueó la cookie de sesión. Permite las cookies para este sitio o abre la aplicación en una pestaña nueva."
      );
    }

    const activeUser = verifiedUser || data?.user;
    if (activeUser) {
      setUser(activeUser);
      safeSetItem(STORAGE_KEY, JSON.stringify(toLightUser(activeUser)));
    }
    return true;
  };

  const register = async (payload: {
    fullName: string;
    username: string;
    email: string;
    password: string;
  }) => {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      credentials: "include",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let errorMessage = "Error al crear la cuenta";
      try {
        const errorData = await res.json();
        errorMessage = errorData.error || errorMessage;
      } catch {
        errorMessage = `Error en el servidor (${res.status})`;
      }
      throw new Error(errorMessage);
    }

    const data = await res.json();
    const verifiedUser = await refreshSession();
    if (!verifiedUser) {
      setUser(null);
      localStorage.removeItem(STORAGE_KEY);
      throw new Error(
        "Tu cuenta fue creada en Neon, pero el navegador bloqueó la cookie de sesión. Permite las cookies para este sitio o abre la aplicación en una pestaña nueva."
      );
    }

    const activeUser = verifiedUser || data?.user;
    if (activeUser) {
      setUser(activeUser);
      safeSetItem(STORAGE_KEY, JSON.stringify(toLightUser(activeUser)));
    }
    return true;
  };

  const logout = async () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setUser(null);
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Error en logout:", error);
    } finally {
      window.location.assign("/login");
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, refreshSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth debe ser usado dentro de un AuthProvider");
  }
  return context;
}