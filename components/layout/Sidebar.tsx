"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Receipt,
  Pin,
  BarChart3,
  Users,
  Target,
  Clock,
  Settings,
  ChevronLeft,
  ChevronRight,
  Wallet,
  Zap,
  LogOut,
  User,
} from "lucide-react";
import { useFamilyStore } from "@/store/familyStore";
import { useAuth } from "@/contexts/AuthContext";
import { formatMonthKey } from "@/lib/utils";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/gastos", icon: Receipt, label: "Gastos" },
  { href: "/fijos", icon: Pin, label: "Gastos Fijos" },
  { href: "/analisis", icon: BarChart3, label: "Análisis" },
  { href: "/familia", icon: Users, label: "Familia" },
  { href: "/presupuestos", icon: Target, label: "Presupuestos" },
  { href: "/historial", icon: Clock, label: "Historial" },
  { href: "/configuracion", icon: Settings, label: "Configuración" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, setSidebarCollapsed, activeMonth, settings } = useFamilyStore();
  const { user, logout } = useAuth();

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarCollapsed ? 70 : 240 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="fixed top-0 left-0 h-full z-40 flex flex-col"
      style={{
        background: "linear-gradient(180deg, #0a0f1e 0%, #080c14 100%)",
        borderRight: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 overflow-hidden" style={{ minHeight: 72 }}>
        <div
          className="flex items-center justify-center rounded-xl flex-shrink-0"
          style={{
            width: 38,
            height: 38,
            background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
            boxShadow: "0 0 20px rgba(99,102,241,0.4)",
          }}
        >
          <Wallet size={18} color="white" />
        </div>
        <AnimatePresence>
          {!sidebarCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              <div className="font-bold text-base leading-tight" style={{ color: "#f1f5f9" }}>
                FamilyFlow
              </div>
              <div className="text-xs" style={{ color: "#475569" }}>
                {settings.familyName}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Active month pill */}
      <AnimatePresence>
        {!sidebarCollapsed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-3 mb-3 px-3 py-2 rounded-lg flex items-center gap-2"
            style={{
              background: "rgba(99,102,241,0.08)",
              border: "1px solid rgba(99,102,241,0.15)",
            }}
          >
            <Zap size={12} color="#6366f1" />
            <span style={{ fontSize: 11, color: "#a5b4fc", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>
              {formatMonthKey(activeMonth)}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav items */}
      <nav className="flex-1 px-2 space-y-1 overflow-y-auto overflow-x-hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          let label = item.label;
          if (item.href === "/familia") {
            label = settings.accountType === "empresa" ? "Integrantes" : "Familia";
          }
          
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: sidebarCollapsed ? 0 : 2 }}
                className={cn("sidebar-item", isActive && "active")}
                title={sidebarCollapsed ? label : undefined}
              >
                <span className="icon flex-shrink-0">
                  <item.icon size={18} />
                </span>
                <AnimatePresence>
                  {!sidebarCollapsed && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* User info + logout */}
      <AnimatePresence>
        {!sidebarCollapsed ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="mx-3 mb-3 p-3 rounded-xl flex items-center gap-2"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div
              style={{
                width: 30,
                height: 30,
                borderRadius: 8,
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <User size={14} color="white" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#f1f5f9", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {user?.displayName || user?.username || "Usuario"}
              </div>
              <div style={{ fontSize: 10, color: "#475569" }}>Cuenta activa</div>
            </div>
            <button
              onClick={logout}
              title="Cerrar sesión"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#475569",
                padding: 4,
                borderRadius: 6,
                display: "flex",
                transition: "color 0.2s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#f87171")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#475569")}
            >
              <LogOut size={14} />
            </button>
          </motion.div>
        ) : (
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={logout}
            title="Cerrar sesión"
            className="m-3 mt-0 flex items-center justify-center rounded-lg transition-all"
            style={{
              height: 36,
              width: "calc(100% - 24px)",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
              color: "#475569",
              cursor: "pointer",
            }}
          >
            <LogOut size={16} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Collapse toggle */}
      <button
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        className="m-3 mt-0 flex items-center justify-center rounded-lg transition-all"
        style={{
          height: 36,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.06)",
          color: "#475569",
          cursor: "pointer",
        }}
        title={sidebarCollapsed ? "Expandir menú" : "Colapsar menú"}
      >
        {sidebarCollapsed ? <ChevronRight size={16} /> : (
          <div className="flex items-center gap-2 px-3">
            <ChevronLeft size={16} />
            {!sidebarCollapsed && <span style={{ fontSize: 12 }}>Colapsar</span>}
          </div>
        )}
      </button>
    </motion.aside>
  );
}
