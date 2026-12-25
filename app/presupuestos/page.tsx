"use client";

import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Target, Save } from "lucide-react";
import Header from "@/components/layout/Header";
import { Card, ProgressBar, EmptyState } from "@/components/ui/index";
import { useFamilyStore, selectTotalByMonth, selectExpensesByCategory } from "@/store/familyStore";
import { formatCurrency, formatMonthKey, getCategoryById } from "@/lib/utils";
import { getCategories } from "@/lib/constants";
import type { CategoryId } from "@/types";

export default function PresupuestosPage() {
  const { budgets, setBudget, activeMonth, expenses, members, settings } = useFamilyStore();
  
  const categories = getCategories(settings.accountType);

  const currentBudget = budgets.find((b) => b.monthKey === activeMonth);
  const totalSpent = selectTotalByMonth(expenses, activeMonth);
  const byCat = selectExpensesByCategory(expenses, activeMonth);

  const totalIncome = members.reduce((s, m) => s + m.incomes.reduce((s2, i) => s2 + i.amount, 0), 0);
  const isBusiness = settings.accountType === "empresa";

  const [totalBudget, setTotalBudget] = useState(String(currentBudget?.total ?? ""));
  const [catBudgets, setCatBudgets] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    categories.forEach((c) => {
      init[c.id] = String(currentBudget?.byCategory?.[c.id] ?? "");
    });
    return init;
  });
  const [saved, setSaved] = useState(false);

  // Los datos llegan de la base después de abrir la pantalla: sin esto el
  // formulario quedaba vacío y al guardar borraba el presupuesto del mes.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTotalBudget(String(currentBudget?.total ?? ""));
    setCatBudgets(
      Object.fromEntries(categories.map((c) => [c.id, String(currentBudget?.byCategory?.[c.id] ?? "")]))
    );
  }, [currentBudget, categories]);

  const handleSave = () => {
    const total = parseFloat(totalBudget.replace(",", ".")) || 0;
    const byCategory: Partial<Record<CategoryId, number>> = {};
    Object.entries(catBudgets).forEach(([k, v]) => {
      const n = parseFloat(v.replace(",", "."));
      if (!isNaN(n) && n > 0) byCategory[k as CategoryId] = n;
    });
    setBudget(activeMonth, total, byCategory);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const catBudgetsSum = Object.values(catBudgets).reduce((s, v) => {
    const n = parseFloat(v.replace(",", "."));
    return s + (isNaN(n) ? 0 : n);
  }, 0);

  const totalNum = parseFloat(totalBudget.replace(",", ".")) || 0;
  const remaining = totalNum - catBudgetsSum;
  const budgetPct = totalNum > 0 ? (totalSpent / totalNum) * 100 : 0;

  const recommendations = useMemo(() => {
    if (totalIncome <= 0) return [];
    if (isBusiness) {
        return [
          { label: "60% — Costos Operativos", amount: totalIncome * 0.6, color: "#6366f1" },
          { label: "25% — Reinversión / Stock", amount: totalIncome * 0.25, color: "#10b981" },
          { label: "15% — Fondo de Reserva", amount: totalIncome * 0.15, color: "#f59e0b" },
        ];
    }
    return [
      { label: "50% — Necesidades básicas", amount: totalIncome * 0.5, color: "#6366f1" },
      { label: "30% — Gastos personales", amount: totalIncome * 0.3, color: "#10b981" },
      { label: "20% — Ahorro / emergencias", amount: totalIncome * 0.2, color: "#f59e0b" },
    ];
  }, [totalIncome, isBusiness]);

  return (
    <div>
      <Header title="Presupuestos" subtitle={`Definir límites de gasto — ${formatMonthKey(activeMonth)}`} />

      <div style={{ padding: 24 }}>
        {/* Budget overview */}
        {currentBudget?.total ? (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 mb-6"
            style={{
              background: "linear-gradient(135deg, rgba(99,102,241,0.06), rgba(6,182,212,0.04))",
              borderTop: "1px solid rgba(99,102,241,0.2)",
            }}
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>Estado del Presupuesto</h3>
                <p style={{ fontSize: 13, color: "#475569" }}>{formatMonthKey(activeMonth)}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ fontSize: 28, fontWeight: 900, color: budgetPct >= 100 ? "#f43f5e" : "#6366f1" }}>
                  {budgetPct.toFixed(1)}%
                </div>
                <div style={{ fontSize: 12, color: "#475569" }}>utilizado</div>
              </div>
            </div>

            <ProgressBar value={totalSpent} max={currentBudget.total} color="#6366f1" height={12} animated showLabel />

            <div className="cols-3" style={{ display: "grid", gap: 16, marginTop: 20 }}>
              {[
                { label: "Presupuesto", value: formatCurrency(currentBudget.total), color: "#6366f1" },
                { label: "Gastado", value: formatCurrency(totalSpent), color: "#f43f5e" },
                { label: "Disponible", value: formatCurrency(Math.max(0, currentBudget.total - totalSpent)), color: "#10b981" },
              ].map((s) => (
                <div key={s.label} className="text-center p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.03)" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}

        <div className="cols-2" style={{ display: "grid", gap: 20, alignItems: "start" }}>
          {/* Budget form */}
          <Card
            title="Configurar Presupuesto"
            subtitle={`Para ${formatMonthKey(activeMonth)}`}
            action={
              <button
                className={saved ? "btn-secondary" : "btn-primary"}
                onClick={handleSave}
                style={{ fontSize: 13 }}
              >
                <Save size={14} />
                {saved ? "✓ Guardado!" : "Guardar"}
              </button>
            }
          >
            <div style={{ display: "grid", gap: 14 }}>
              {/* Total budget */}
              <div>
                <label className="fl-label">Presupuesto total del mes</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6366f1", fontWeight: 700 }}>$</span>
                  <input
                    type="number"
                    step="100"
                    min="0"
                    className="ff-input"
                    style={{ paddingLeft: 24, fontSize: 18, fontWeight: 700 }}
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(e.target.value)}
                    placeholder="0"
                  />
                </div>
                {totalIncome > 0 && (
                  <p style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>
                    💡 {isBusiness ? "Ingresos proyectados" : "Ingresos integrantes"}: {formatCurrency(totalIncome)} · Recomendado: {formatCurrency(totalIncome * (isBusiness ? 0.85 : 0.8))}
                  </p>
                )}
              </div>

              <div className="divider" />

              <p style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8" }}>Presupuesto por categoría (opcional)</p>

              <div style={{ display: "grid", gap: 8, maxHeight: 380, overflowY: "auto" }}>
                {categories.map((cat) => {
                  const spent = byCat[cat.id] ?? 0;
                  const limit = parseFloat(catBudgets[cat.id].replace(",", ".")) || 0;
                  const pct = limit > 0 ? (spent / limit) * 100 : 0;
                  return (
                    <div key={cat.id} className="p-3 rounded-xl" style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}>
                      <div className="flex items-center gap-3">
                        <span style={{ fontSize: 18, flexShrink: 0 }}>{cat.icon}</span>
                        <span style={{ fontSize: 13, color: "#94a3b8", flex: 1 }}>{cat.name}</span>
                        <div style={{ position: "relative", width: 100 }}>
                          <span style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", color: cat.color, fontWeight: 700, fontSize: 12 }}>$</span>
                          <input
                            type="number"
                            step="100"
                            className="ff-input"
                            style={{ paddingLeft: 20, paddingRight: 8, paddingTop: 6, paddingBottom: 6, fontSize: 13, width: "100%" }}
                            value={catBudgets[cat.id]}
                            onChange={(e) => setCatBudgets((p) => ({ ...p, [cat.id]: e.target.value }))}
                            placeholder="0"
                          />
                        </div>
                      </div>
                      {limit > 0 && spent > 0 && (
                        <div style={{ marginTop: 6 }}>
                          <ProgressBar value={spent} max={limit} color={cat.color} height={3} animated />
                          <div style={{ fontSize: 10, color: "#475569", marginTop: 2 }}>
                            {formatCurrency(spent)} / {formatCurrency(limit)}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Sum check */}
              {catBudgetsSum > 0 && (
                <div
                  className="p-3 rounded-xl flex justify-between"
                  style={{
                    background: remaining >= 0 ? "rgba(16,185,129,0.08)" : "rgba(244,63,94,0.08)",
                    border: `1px solid ${remaining >= 0 ? "rgba(16,185,129,0.2)" : "rgba(244,63,94,0.2)"}`,
                  }}
                >
                  <span style={{ fontSize: 13, color: remaining >= 0 ? "#10b981" : "#f43f5e" }}>
                    {remaining >= 0 ? `✅ Sin asignar: ${formatCurrency(remaining)}` : `⚠️ Excede por: ${formatCurrency(-remaining)}`}
                  </span>
                </div>
              )}
            </div>
          </Card>

          {/* Recommendations + category status */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {totalIncome > 0 && (
              <Card title="Regla 50/30/20" subtitle="Distribución recomendada basada en tus ingresos">
                {recommendations.map((r) => (
                  <div key={r.label} className="mb-4">
                    <div className="flex justify-between mb-1">
                      <span style={{ fontSize: 13, color: "#94a3b8" }}>{r.label}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: r.color }}>{formatCurrency(r.amount)}</span>
                    </div>
                    <ProgressBar value={r.amount} max={totalIncome} color={r.color} height={5} animated />
                  </div>
                ))}
                <button
                  className="btn-secondary w-full mt-2"
                  style={{ width: "100%", justifyContent: "center", fontSize: 13 }}
                  onClick={() => setTotalBudget(String(Math.round(totalIncome * 0.8)))}
                >
                  Aplicar 80% como presupuesto
                </button>
              </Card>
            )}

            {/* Category progress vs budget */}
            <Card title="Progreso por Categoría" subtitle="Gasto actual vs límite definido">
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {categories.filter((c) => byCat[c.id] || (parseFloat(catBudgets[c.id]) > 0)).map((cat) => {
                  const spent = byCat[cat.id] ?? 0;
                  const limit = currentBudget?.byCategory?.[cat.id] ?? 0;
                  const pct = limit > 0 ? (spent / limit) * 100 : 0;
                  return (
                    <div key={cat.id}>
                      <div className="flex justify-between mb-1">
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>{cat.icon} {cat.name}</span>
                        <span style={{ fontSize: 12, color: pct > 100 ? "#f43f5e" : "#64748b" }}>
                          {formatCurrency(spent)}{limit > 0 ? ` / ${formatCurrency(limit)}` : ""}
                        </span>
                      </div>
                      <ProgressBar value={spent} max={limit || spent || 1} color={cat.color} height={4} animated />
                    </div>
                  );
                })}
                {Object.keys(byCat).length === 0 && (
                  <EmptyState icon="🎯" title="Sin gastos este mes" description="Los límites se mostrarán cuando agregues gastos" />
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
