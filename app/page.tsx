"use client";

import React, { useMemo } from "react";
import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, CartesianGrid, LineChart, Line, Area, AreaChart, Legend
} from "recharts";
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle, ArrowRight, Zap } from "lucide-react";
import { useFamilyStore, selectExpensesByMonth, selectTotalByMonth, selectTotalIncome, selectExpensesByCategory, selectExpensesByHousehold, selectExpensesByMember } from "@/store/familyStore";
import { formatCurrency, getCategoryById, getMonthLabel, getPreviousMonths, formatMonthKey } from "@/lib/utils";
import { getCategories } from "@/lib/constants";
import StatCard from "@/components/ui/StatCard";
import { ProgressBar, Card, EmptyState } from "@/components/ui/index";
import Header from "@/components/layout/Header";
import Link from "next/link";

const CUSTOM_TOOLTIP_STYLE = {
  background: "#0f1624",
  border: "1px solid rgba(99,102,241,0.3)",
  borderRadius: 10,
  color: "#f1f5f9",
  fontSize: 13,
  padding: "10px 14px",
};

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={CUSTOM_TOOLTIP_STYLE}>
      <p style={{ fontWeight: 600, marginBottom: 4, color: "#94a3b8" }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color ?? "#f1f5f9" }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { expenses, members, budgets, activeMonth, fixedExpenses, settings } = useFamilyStore();

  const categories = getCategories(settings.accountType);
  const locations = settings.locations;
  const isBusiness = settings.accountType === "empresa";

  const totalSpent = useMemo(() => selectTotalByMonth(expenses, activeMonth), [expenses, activeMonth]);
  const totalIncome = useMemo(() => selectTotalIncome(members), [members]);
  const budget = useMemo(() => budgets.find((b) => b.monthKey === activeMonth), [budgets, activeMonth]);
  const budgetTotal = budget?.total ?? 0;
  const byCategory = useMemo(() => selectExpensesByCategory(expenses, activeMonth), [expenses, activeMonth]);
  const byHousehold = useMemo(() => selectExpensesByHousehold(expenses, activeMonth), [expenses, activeMonth]);
  const byMember = useMemo(() => selectExpensesByMember(expenses, activeMonth), [expenses, activeMonth]);

  const savings = totalIncome - totalSpent;
  const budgetPct = budgetTotal > 0 ? (totalSpent / budgetTotal) * 100 : 0;
  const savingsPct = totalIncome > 0 ? (savings / totalIncome) * 100 : 0;

  const monthExpenses = useMemo(() => selectExpensesByMonth(expenses, activeMonth), [expenses, activeMonth]);
  const unpaidTotal = monthExpenses.filter((e) => !e.paid).reduce((s, e) => s + e.amount, 0);
  const paidTotal = monthExpenses.filter((e) => e.paid).reduce((s, e) => s + e.amount, 0);

  // Pie data
  const pieData = useMemo(() =>
    Object.entries(byCategory)
      .map(([catId, amount]) => {
        const cat = getCategoryById(catId, categories);
        return { name: cat.name, value: amount, color: cat.color, icon: cat.icon };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 7),
    [byCategory, categories]
  );

  // Last 6 months bar chart
  const last6Months = getPreviousMonths(6);
  const barData = last6Months.map((mk) => ({
    name: getMonthLabel(mk),
    Gastos: selectTotalByMonth(expenses, mk),
    Ingresos: totalIncome,
  }));

  // Location pie
  const householdData = Object.entries(byHousehold).map(([hh, amount]) => {
    const loc = locations.find(l => l.id === hh);
    return {
      name: loc?.name || "Sin nombre",
      value: amount,
      color: "#6366f1", // Default color for bars
    };
  });

  // Alert state
  const alertLevel = budgetPct >= 100 ? "danger" : budgetPct >= 80 ? "warning" : "ok";

  // Top categories
  const topCats = [...Object.entries(byCategory)]
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5);

  const fixedTotal = fixedExpenses.filter((f) => f.active).reduce((s, f) => s + f.amount, 0);

  return (
    <div>
      <Header title="Dashboard" subtitle={`Resumen de ${formatMonthKey(activeMonth)}`} />

      <div style={{ padding: "24px" }}>
        {/* Budget alert banner */}
        {budgetTotal > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`alert ${alertLevel === "danger" ? "alert-danger" : alertLevel === "warning" ? "alert-warning" : "alert-success"} mb-6`}
          >
            {alertLevel === "danger" ? <AlertCircle size={16} /> : alertLevel === "warning" ? <AlertCircle size={16} /> : <CheckCircle size={16} />}
            <div>
              <strong>
                {alertLevel === "danger"
                  ? `⚠️ Presupuesto excedido en ${formatCurrency(totalSpent - budgetTotal)}`
                  : alertLevel === "warning"
                  ? `🔔 Usaste el ${budgetPct.toFixed(0)}% del presupuesto`
                  : `✅ Estás dentro del presupuesto — ${formatCurrency(budgetTotal - totalSpent)} disponible`}
              </strong>
            </div>
          </motion.div>
        )}

        {/* Stat cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: 16,
            marginBottom: 24,
          }}
        >
          <StatCard
            title="Total Gastado"
            value={totalSpent}
            icon="💸"
            color="#f43f5e"
            subtitle={`${monthExpenses.length} gastos este mes`}
          />
          <StatCard
            title={isBusiness ? "Ingresos Totales" : "Ingresos Integrantes"}
            value={totalIncome}
            icon="💰"
            color="#10b981"
            subtitle={isBusiness ? "Proyección de ventas / cobros" : "Total del equipo de integrantes"}
          />
          <StatCard
            title="Ahorro del Mes"
            value={Math.max(0, savings)}
            icon={savings >= 0 ? "🐷" : "📉"}
            color={savings >= 0 ? "#10b981" : "#f43f5e"}
            subtitle={`${savingsPct.toFixed(1)}% de los ingresos`}
          />
          <StatCard
            title="Gastos Fijos"
            value={fixedTotal}
            icon="📌"
            color="#6366f1"
            subtitle={`${fixedExpenses.filter((f) => f.active).length} gastos recurrentes`}
          />
          <StatCard
            title="Por Pagar"
            value={unpaidTotal}
            icon="⏳"
            color="#f59e0b"
            subtitle={`${monthExpenses.filter((e) => !e.paid).length} pendientes`}
          />
          <StatCard
            title="Ya Pagado"
            value={paidTotal}
            icon="✅"
            color="#06b6d4"
            subtitle={`${monthExpenses.filter((e) => e.paid).length} completados`}
          />
        </div>

        {/* Budget progress */}
        {budgetTotal > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-5 mb-6"
          >
            <div className="flex justify-between items-center mb-3">
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: "#f1f5f9" }}>Presupuesto Mensual</h3>
                <p style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                  {formatCurrency(totalSpent)} de {formatCurrency(budgetTotal)}
                </p>
              </div>
              <span style={{ fontSize: 24, fontWeight: 800, color: alertLevel === "danger" ? "#f43f5e" : alertLevel === "warning" ? "#f59e0b" : "#10b981" }}>
                {budgetPct.toFixed(0)}%
              </span>
            </div>
            <ProgressBar value={totalSpent} max={budgetTotal} color="#6366f1" height={10} animated />
          </motion.div>
        )}

        {/* Charts row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          {/* Pie chart */}
          <Card title="Gastos por Categoría" subtitle="Distribución del mes actual">
            {pieData.length === 0 ? (
              <EmptyState icon="🥧" title="Sin datos aún" description="Agregá gastos para ver la distribución" />
            ) : (
              <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const d = payload[0].payload;
                        return (
                          <div style={CUSTOM_TOOLTIP_STYLE}>
                            <p>{d.icon} {d.name}</p>
                            <p style={{ fontWeight: 700, color: d.color }}>{formatCurrency(d.value)}</p>
                          </div>
                        );
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                  {pieData.map((d) => (
                    <div key={d.name} className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>{d.icon} {d.name}</span>
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#f1f5f9" }}>{formatCurrency(d.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Location breakdown */}
          <Card title={isBusiness ? "Por Sucursal" : "Por Ubicación"} subtitle="Distribución por sede/lugar">
            {householdData.length === 0 ? (
              <EmptyState icon="🏠" title="Sin datos" description="Agregá gastos con ubicación asignada" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                <ResponsiveContainer width="100%" height={120}>
                  <PieChart>
                    <Pie data={householdData} cx="50%" cy="50%" outerRadius={55} dataKey="value" paddingAngle={3}>
                      {householdData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} stroke="transparent" />
                      ))}
                    </Pie>
                    <Tooltip content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const d = payload[0].payload;
                      return <div style={CUSTOM_TOOLTIP_STYLE}><p>{d.name}</p><p style={{ fontWeight: 700 }}>{formatCurrency(d.value)}</p></div>;
                    }} />
                  </PieChart>
                </ResponsiveContainer>
                {householdData.map((d) => (
                  <div key={d.name}>
                    <div className="flex justify-between mb-1">
                      <span style={{ fontSize: 13, color: "#94a3b8" }}>{d.name}</span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: d.color }}>{formatCurrency(d.value)}</span>
                    </div>
                    <ProgressBar value={d.value} max={totalSpent} color={d.color} height={5} animated />
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Bar chart - 6 months */}
        <Card title="Últimos 6 Meses" subtitle="Evolución de gastos vs ingresos" className="mb-5">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
              <Bar dataKey="Gastos" fill="#6366f1" radius={[4, 4, 0, 0]} />
              {totalIncome > 0 && <Bar dataKey="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.6} />}
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Bottom row */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Top categories */}
          <Card title="Top Categorías" subtitle="Mayor gasto este mes">
            {topCats.length === 0 ? (
              <EmptyState icon="📊" title="Sin datos" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {topCats.map(([catId, amount]) => {
                  const cat = getCategoryById(catId, categories);
                  return (
                    <div key={catId}>
                      <div className="flex justify-between mb-1">
                        <span style={{ fontSize: 13, color: "#94a3b8" }}>
                          {cat.icon} {cat.name}
                        </span>
                        <span style={{ fontSize: 13, fontWeight: 700, color: cat.color }}>
                          {formatCurrency(amount)}
                        </span>
                      </div>
                      <ProgressBar value={amount} max={totalSpent} color={cat.color} height={4} animated />
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Member breakdown */}
          <Card title="Por Miembro" subtitle="Gasto asignado por persona">
            {Object.keys(byMember).length === 0 ? (
              <EmptyState icon="👥" title="Sin datos" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {members
                  .filter((m) => byMember[m.id] != null)
                  .sort((a, b) => (byMember[b.id] ?? 0) - (byMember[a.id] ?? 0))
                  .map((member) => {
                    const amount = byMember[member.id] ?? 0;
                    return (
                      <div key={member.id}>
                        <div className="flex justify-between mb-1">
                          <span style={{ fontSize: 13, color: "#94a3b8" }}>
                            {member.avatar} {member.name}
                          </span>
                          <span style={{ fontSize: 13, fontWeight: 700, color: member.color }}>
                            {formatCurrency(amount)}
                          </span>
                        </div>
                        <ProgressBar value={amount} max={totalSpent} color={member.color} height={4} animated />
                      </div>
                    );
                  })}
              </div>
            )}
          </Card>
        </div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-5 p-4 rounded-xl flex flex-wrap gap-3"
          style={{ background: "rgba(99,102,241,0.05)", border: "1px solid rgba(99,102,241,0.1)" }}
        >
          <span style={{ fontSize: 13, color: "#6366f1", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
            <Zap size={14} /> Accesos rápidos:
          </span>
          {[
            { href: "/gastos", label: "Ver todos los gastos" },
            { href: "/fijos", label: "Gastos fijos" },
            { href: "/presupuestos", label: "Ajustar presupuesto" },
            { href: "/analisis", label: "Ver análisis" },
          ].map((item) => (
            <Link key={item.href} href={item.href}>
              <span
                className="flex items-center gap-1 hover-underline"
                style={{ fontSize: 13, color: "#94a3b8", cursor: "pointer" }}
              >
                {item.label} <ArrowRight size={12} />
              </span>
            </Link>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
