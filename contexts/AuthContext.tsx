"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { login, logout, register, onAuthChange, getCurrentUser, sendPasswordReset } from "@/lib/auth";
import { loadUserData } from "@/lib/db";
import { useFamilyStore } from "@/store/familyStore";
import type { AuthUser } from "@/lib/auth";

function raceThrow<T>(promise: Promise<T>, ms: number, msg: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(msg)), ms)),
  ]);
}

export interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  dataLoading: boolean;
  login: (emailOrUsername: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (emailOrUsername: string, password: string, displayName?: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const store = useFamilyStore();
  const initDone = useRef(false);
  const isManualAuth = useRef(false);

  // Carga datos de BD en segundo plano — no bloquea la UI
  const loadDataBg = (userId: string) => {
    setDataLoading(true);
    loadUserData(userId)
      .then((data) => store.loadFromDB(data))
      .catch((e) => console.error("[Auth] Error cargando datos:", e))
      .finally(() => setDataLoading(false));
  };

  useEffect(() => {
    let mounted = true;

    // ─── Leer sesión del localStorage (0ms, sin red) ───────────────────────
    const authUser = getCurrentUser(); // síncrono, lee localStorage directamente

    if (authUser) {
      store.setCurrentUserId(authUser.id);
      setUser(authUser);
    } else {
      setUser(null);
      store.setCurrentUserId(null);
    }

    // Mostrar app inmediatamente — la verificación fue instantánea
    setLoading(false);
    initDone.current = true;

    // Cargar datos de BD en background si hay sesión
    if (authUser) {
      loadDataBg(authUser.id);
    }

    // ─── Listener para cambios EXTERNOS ───────────────────────────────────
    // (logout en otra tab, token refresh, etc.)
    const unsubscribe = onAuthChange((extUser) => {
      if (!mounted) return;
      if (isManualAuth.current) return; // ignorar eventos que disparamos nosotros

      if (extUser) {
        store.setCurrentUserId(extUser.id);
        setUser(extUser);
        loadDataBg(extUser.id);
      } else {
        setUser(null);
        store.setCurrentUserId(null);
        store.clearStore();
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Login ────────────────────────────────────────────────────────────────
  // IMPORTANTE: NO llamamos setLoading(true) aquí — el formulario maneja su
  // propio estado de carga. Llamar setLoading(true) causa conflictos con el
  // redirect del ClientLayout.
  const handleLogin = async (emailOrUsername: string, password: string) => {
    isManualAuth.current = true;
    try {
      const authUser = await raceThrow(
        login(emailOrUsername, password),
        12000,
        "La conexión tardó demasiado. Verificá tu internet e intentá de nuevo."
      );
      store.setCurrentUserId(authUser.id);
      setUser(authUser);
      // El redirect a "/" lo maneja ClientLayout automáticamente cuando user !== null
      loadDataBg(authUser.id);
    } finally {
      isManualAuth.current = false;
    }
  };

  // ── Logout ───────────────────────────────────────────────────────────────
  const handleLogout = async () => {
    isManualAuth.current = true;
    try {
      await raceThrow(logout(), 5000, "Error al cerrar sesión.");
    } catch (e) {
      console.error("[Auth] Logout error:", e);
    } finally {
      setUser(null);
      store.setCurrentUserId(null);
      store.clearStore();
      isManualAuth.current = false;
    }
  };

  // ── Register ─────────────────────────────────────────────────────────────
  const handleRegister = async (emailOrUsername: string, password: string, displayName?: string) => {
    isManualAuth.current = true;
    try {
      const authUser = await raceThrow(
        register(emailOrUsername, password, displayName),
        12000,
        "La creación de cuenta tardó demasiado. Asegurate de tener buena conexión e intentá de nuevo."
      );
      // Solo setear usuario si el registro NO requiere confirmar email
      // (si requiere confirmación, authUser.id existe pero la sesión no está activa)
      store.setCurrentUserId(authUser.id);
      setUser(authUser);
      loadDataBg(authUser.id);
    } finally {
      isManualAuth.current = false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        dataLoading,
        login: handleLogin,
        logout: handleLogout,
        register: handleRegister,
        sendPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
