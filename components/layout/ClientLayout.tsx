"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname, useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import WelcomeModal from "./WelcomeModal";
import { useFamilyStore } from "@/store/familyStore";
import { useAuth } from "@/contexts/AuthContext";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, dataLoading } = useAuth();
  const { sidebarCollapsed, setSidebarCollapsed } = useFamilyStore();
  const [showBypass, setShowBypass] = React.useState(false);

  // Mostrar botón de escape si tarda más de 5s
  React.useEffect(() => {
    if (loading) {
      const t = setTimeout(() => setShowBypass(true), 5000);
      return () => clearTimeout(t);
    } else {
      setShowBypass(false);
    }
  }, [loading]);

  // En el celular el menú arranca plegado: abierto tapa más de la mitad de la pantalla
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) setSidebarCollapsed(true);
  }, [setSidebarCollapsed]);

  const isAuthPage = pathname.startsWith("/login");

  // Redirect guard (solo cuando loading termina)
  useEffect(() => {
    if (!loading) {
      if (!user && !isAuthPage) {
        router.replace("/login");
      } else if (user && isAuthPage) {
        router.replace("/");
      }
    }
  }, [user, loading, isAuthPage, router]);

  // ── Pantalla de carga de sesión ──────────────────────────────────────────
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #060b18 0%, #0a0f1e 50%, #080c14 100%)",
          gap: 20,
          fontFamily: "'Inter', -apple-system, sans-serif",
        }}
      >
        {/* Logo */}
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 18,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 26,
            boxShadow: "0 0 32px rgba(99,102,241,0.4)",
            animation: "pulse-logo 2s ease-in-out infinite",
            marginBottom: 4,
          }}
        >
          💰
        </div>

        {/* Spinner */}
        <div
          style={{
            width: 28,
            height: 28,
            border: "2.5px solid rgba(99,102,241,0.15)",
            borderTopColor: "#6366f1",
            borderRadius: "50%",
            animation: "spin 0.7s linear infinite",
          }}
        />

        <div style={{ textAlign: "center" }}>
          <p style={{ color: "#94a3b8", fontSize: 15, fontWeight: 600, letterSpacing: "-0.2px" }}>
            FamilyFlow
          </p>
          <p style={{ color: "#334155", fontSize: 12, marginTop: 4 }}>
            Iniciando...
          </p>
        </div>

        {showBypass && (
          <button
            onClick={() => { try { localStorage.clear(); } catch (e) {} window.location.href = "/login"; }}
            style={{
              marginTop: 8,
              padding: "9px 18px",
              background: "rgba(244,63,94,0.12)",
              border: "1px solid rgba(244,63,94,0.25)",
              borderRadius: 10,
              color: "#fb7185",
              fontSize: 13,
              fontWeight: 600,
              fontFamily: "inherit",
              cursor: "pointer",
            }}
          >
            Está tardando mucho — ir al inicio de sesión
          </button>
        )}

        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes pulse-logo {
            0%, 100% { box-shadow: 0 0 32px rgba(99,102,241,0.4); }
            50% { box-shadow: 0 0 48px rgba(99,102,241,0.65); }
          }
        `}</style>
      </div>
    );
  }

  // Páginas de auth: sin sidebar
  if (isAuthPage) return <>{children}</>;

  // Sin usuario y sin estar en auth: redirect en curso
  if (!user) return null;

  // ── App con sidebar ──────────────────────────────────────────────────────
  return (
    <div className="grid-bg min-h-screen" style={{ display: "flex" }}>
      <Sidebar />

      <motion.main
        initial={false}
        animate={{ marginLeft: sidebarCollapsed ? 70 : 240 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="flex-1 min-h-screen"
        style={{ overflowY: "auto" }}
      >
        {/* Indicador de carga de datos en background — barra fina en el tope */}
        <AnimatePresence>
          {dataLoading && (
            <motion.div
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeInOut" }}
              style={{
                position: "fixed",
                top: 0,
                left: sidebarCollapsed ? 70 : 240,
                right: 0,
                height: 2,
                background: "linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4)",
                transformOrigin: "left center",
                zIndex: 100,
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </motion.main>
      
      <WelcomeModal />
    </div>
  );
}
