"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Archive } from "lucide-react";
import Header from "@/components/layout/Header";
import { useFamilyStore } from "@/store/familyStore";
import { formatCurrency, formatMonthKey, getCategoryById } from "@/lib/utils";
import { Card, EmptyState, ProgressBar } from "@/components/ui/index";
import { getCategories } from "@/lib/constants";
import type { MonthSnapshot, Category, Location } from "@/types";

function SnapshotCard({ snapshot, categories, locations, isBusiness }: { 
  snapshot: MonthSnapshot, 
  categories: Category[], 
  locations: Location[],
  isBusiness: boolean
}) {
  const [expanded, setExpanded] = useState(false);
  const totalSpent = snapshot.expenses.reduce((s, e) => s + e.amount, 0);
  const budgetPct = snapshot.budgets.total > 0 ? (totalSpent / snapshot.budgets.total) * 100 : 0;

  // Category breakdown
  const byCat: Record<string, number> = {};
  snapshot.expenses.forEach((e) => {
    byCat[e.categoryId] = (byCat[e.categoryId] ?? 0) + e.amount;
  });

  // Household breakdown
  const byHH: Record<string, number> = {};
  snapshot.expenses.forEach((e) => {
    byHH[e.household] = (byHH[e.household] ?? 0) + e.amount;
  });

  const savings = snapshot.totalIncome - totalSpent;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
    >
      <button
        className="w-full p-5 flex items-center gap-4 text-left"
        style={{ cursor: "pointer", background: "none", border: "none", color: "inherit" }}
        onClick={() => setExpanded(!expanded)}
      >
        {/* Month label */}
        <div
          className="flex items-center justify-center rounded-xl flex-shrink-0"
          style={{
            width: 48,
            height: 48,
            background: "linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.1))",
            border: "1px solid rgba(99,102,241,0.2)",
          }}
        >
          <span style={{ fontSize: 20 }}>📅</span>
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", textTransform: "capitalize" }}>
            {formatMonthKey(snapshot.monthKey)}
          </div>
          <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
            {snapshot.expenses.length} gastos · Cerrado el{" "}
            {new Date(snapshot.closedAt).toLocaleDateString("es-AR")}
          </div>
        </div>

        <div className="flex gap-8 items-center">
          <div className="text-right">
            <div style={{ fontSize: 18, fontWeight: 800, color: "#f43f5e" }}>{formatCurrency(totalSpent)}</div>
            <div style={{ fontSize: 11, color: "#475569" }}>gastado</div>
          </div>
          {snapshot.totalIncome > 0 && (
            <div className="text-right">
              <div style={{ fontSize: 18, fontWeight: 800, color: savings >= 0 ? "#10b981" : "#f43f5e" }}>
                {formatCurrency(Math.abs(savings))}
              </div>
              <div style={{ fontSize: 11, color: "#475569" }}>{savings >= 0 ? "ahorrado" : "déficit"}</div>
            </div>
          )}
          {expanded ? <ChevronUp size={18} style={{ color: "#475569", flexShrink: 0 }} /> : <ChevronDown size={18} style={{ color: "#475569", flexShrink: 0 }} />}
        </div>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: "hidden" }}
          >
            <div style={{ padding: "0 20px 20px", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
              {/* Budget progress */}
              {snapshot.budgets.total > 0 && (
                <div style={{ marginTop: 16, marginBottom: 16 }}>
                  <div className="flex justify-between mb-2">
                    <span style={{ fontSize: 13, color: "#94a3b8" }}>Presupuesto utilizado</span>
                    <span style={{ fontSize: 13, fontWeight: 600, color: budgetPct >= 100 ? "#f43f5e" : "#6366f1" }}>
                      {budgetPct.toFixed(0)}% de {formatCurrency(snapshot.budgets.total)}
                    </span>
                  </div>
                  <ProgressBar value={totalSpent} max={snapshot.budgets.total} color="#6366f1" height={7} animated={false} />
                </div>
              )}

              {/* Category breakdown */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10 }}>Por categoría</p>
                  {Object.entries(byCat)
                    .sort(([, a], [, b]) => b - a)
                    .slice(0, 6)
                    .map(([catId, amount]) => {
                      const cat = getCategoryById(catId, categories);
                      return (
                        <div key={catId} className="flex items-center justify-between mb-2">
                          <span style={{ fontSize: 12, color: "#94a3b8" }}>{cat.icon} {cat.name}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: cat.color }}>{formatCurrency(amount)}</span>
                        </div>
                      );
                    })}
                </div>
                <div>
                  <p style={{ fontSize: 12, fontWeight: 600, color: "#475569", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 10 }}>{isBusiness ? "Por Sede" : "Por Lugar"}</p>
                  {Object.entries(byHH).map(([hh, amount]) => {
                    const loc = locations.find(l => l.id === hh);
                    return (
                      <div key={hh} className="flex justify-between mb-2">
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>
                          {loc?.icon} {loc?.name || hh}
                        </span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#6366f1" }}>{formatCurrency(amount)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function HistorialPage() {
  const { history, expenses, activeMonth, closeMonth, settings } = useFamilyStore();
  const categories = getCategories(settings.accountType);
  const locations = settings.locations;
  const isBusiness = settings.accountType === "empresa";

  const handleCloseCurrent = () => {
    if (confirm(`¿Cerrar el mes ${formatMonthKey(activeMonth)} y archivarlo en el historial?`)) {
      closeMonth(activeMonth);
    }
  };

  return (
    <div>
      <Header title="Historial" subtitle="Archivo de meses anteriores" />

      <div style={{ padding: 24 }}>
        {/* Close month action */}
        <div
          className="glass-card p-5 mb-6 flex items-center justify-between"
          style={{ background: "rgba(99,102,241,0.05)", borderTop: "1px solid rgba(99,102,241,0.2)" }}
        >
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9" }}>Cerrar mes actual</h3>
            <p style={{ fontSize: 13, color: "#475569", marginTop: 2 }}>
              Archivá {formatMonthKey(activeMonth)} para guardarlo en el historial permanentemente.
            </p>
          </div>
          <button className="btn-primary" onClick={handleCloseCurrent}>
            <Archive size={14} />
            Cerrar {formatMonthKey(activeMonth)}
          </button>
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon="📚"
            title="Sin historial aún"
            description="Cuando cierres un mes, aparecerá aquí archivado con todos sus datos."
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <p style={{ fontSize: 13, color: "#475569", marginBottom: 4 }}>
              {history.length} {history.length === 1 ? "mes archivado" : "meses archivados"}
            </p>
            {history.map((snapshot) => (
              <SnapshotCard 
                key={snapshot.monthKey} 
                snapshot={snapshot} 
                categories={categories}
                locations={locations}
                isBusiness={isBusiness}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
