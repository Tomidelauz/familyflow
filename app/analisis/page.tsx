"use client";

import React, { useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Legend, LineChart, Line,
} from "recharts";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import Header from "@/components/layout/Header";
import { Card, EmptyState, ProgressBar } from "@/components/ui/index";
import { useFamilyStore, selectTotalByMonth, selectExpensesByCategory } from "@/store/familyStore";
import { formatCurrency, getPreviousMonths, getMonthLabel, getCategoryById, formatMonthKey } from "@/lib/utils";
import { getCategories } from "@/lib/constants";

const TOOLTIP_STYLE = {
  background: "#0f1624",
  border: "1px solid rgba(99,102,241,0.3)",
  borderRadius: 10,
  color: "#f1f5f9",
  fontSize: 13,
  padding: "10px 14px",
};

function CTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE}>
      <p style={{ fontWeight: 600, marginBottom: 4, color: "#94a3b8" }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i} style={{ color: p.color ?? "#f1f5f9" }}>
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

export default function AnalisisPage() {
  const { expenses, members, budgets, activeMonth, settings } = useFamilyStore();
  const categories = getCategories(settings.accountType);
  const isBusiness = settings.accountType === "empresa";

  const totalIncome = members.reduce((s, m) => s + m.incomes.reduce((s2, i) => s2 + i.amount, 0), 0);

  const last12 = getPreviousMonths(12);
  const last6 = getPreviousMonths(6);

  // Area chart data (12 months)
  const areaData = last12.map((mk) => {
    const spent = selectTotalByMonth(expenses, mk);
    const budget = budgets.find((b) => b.monthKey === mk)?.total ?? 0;
    return {
      name: getMonthLabel(mk),
      Gastos: spent,
      Presupuesto: budget || undefined,
      Ingresos: totalIncome || undefined,
    };
  });

  // Category radar (current month)
  const byCat = selectExpensesByCategory(expenses, activeMonth);
  const radarData = categories.filter((c) => byCat[c.id]).map((c) => ({
    subject: c.icon + " " + c.name.slice(0, 8),
    value: byCat[c.id] ?? 0,
    fullMark: Math.max(...Object.values(byCat), 1),
  }));

  // Month-over-month comparison
  const [y, m] = activeMonth.split("-").map(Number);
  const prevMonth = m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
  const currentTotal = selectTotalByMonth(expenses, activeMonth);
  const prevTotal = selectTotalByMonth(expenses, prevMonth);
  const diff = currentTotal - prevTotal;
  const diffPct = prevTotal > 0 ? (diff / prevTotal) * 100 : 0;

  // Category comparison (current vs prev)
  const prevByCat = selectExpensesByCategory(expenses, prevMonth);
  const catComparison = categories
    .filter((c) => byCat[c.id] || prevByCat[c.id])
    .map((c) => ({
      name: c.icon + " " + c.name,
      "Mes actual": byCat[c.id] ?? 0,
      "Mes anterior": prevByCat[c.id] ?? 0,
      color: c.color,
    }))
    .filter((d) => d["Mes actual"] > 0 || d["Mes anterior"] > 0)
    .sort((a, b) => b["Mes actual"] - a["Mes actual"])
    .slice(0, 8);

  // Savings rate history
  const savingsData = last6.map((mk) => {
    const spent = selectTotalByMonth(expenses, mk);
    const rate = totalIncome > 0 ? Math.max(0, ((totalIncome - spent) / totalIncome) * 100) : 0;
    return { name: getMonthLabel(mk), "Tasa de ahorro (%)": parseFloat(rate.toFixed(1)) };
  });

  // Projections
  const today = new Date();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysPassed = today.getDate();
  const dailyAvg = daysPassed > 0 ? currentTotal / daysPassed : 0;
  const projectedTotal = dailyAvg * daysInMonth;

  return (
    <div>
      <Header title="Análisis & Reportes" subtitle="Tendencias, comparativas y proyecciones" />

      <div style={{ padding: 24 }}>
        {/* KPI row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            {
              label: "vs mes anterior",
              value: formatCurrency(Math.abs(diff)),
              sub: `${Math.abs(diffPct).toFixed(1)}%`,
              icon: diff > 0 ? "📈" : diff < 0 ? "📉" : "➡️",
              color: diff > 0 ? "#f43f5e" : diff < 0 ? "#10b981" : "#94a3b8",
              prefix: diff > 0 ? "↑ Aumentó" : diff < 0 ? "↓ Bajó" : "Sin cambio",
            },
            {
              label: "Proyección del mes",
              value: formatCurrency(projectedTotal),
              sub: `${daysPassed} de ${daysInMonth} días`,
              icon: "🔮",
              color: projectedTotal > (budgets.find(b => b.monthKey === activeMonth)?.total ?? Infinity) ? "#f43f5e" : "#6366f1",
              prefix: "Estimado final",
            },
            {
              label: "Promedio diario",
              value: formatCurrency(dailyAvg),
              sub: "por día este mes",
              icon: "📅",
              color: "#06b6d4",
              prefix: "Ritmo actual",
            },
            {
              label: isBusiness ? "Tasa de ahorro / margen" : "Tasa de ahorro",
              value: `${totalIncome > 0 ? Math.max(0, ((totalIncome - currentTotal) / totalIncome) * 100).toFixed(1) : 0}%`,
              sub: isBusiness ? "del volumen de ingresos" : "del ingreso familiar",
              icon: "🐷",
              color: "#10b981",
              prefix: "Este mes",
              isMoney: false,
            },
          ].map((kpi) => (
            <div key={kpi.label} className="glass-card p-4" style={{ borderTop: `1px solid ${kpi.color}30` }}>
              <div style={{ fontSize: 24 }}>{kpi.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: kpi.color, margin: "8px 0 2px", letterSpacing: "-0.5px" }}>{kpi.value}</div>
              <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 600, marginBottom: 4 }}>{kpi.prefix}</div>
              <div style={{ fontSize: 11, color: "#475569" }}>{kpi.sub}</div>
            </div>
          ))}
        </div>

        {/* Area chart */}
        <Card title="Evolución de 12 Meses" subtitle="Gastos, ingresos y presupuesto" className="mb-5">
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={areaData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gasGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ingGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
              <Area type="monotone" dataKey="Gastos" stroke="#6366f1" fill="url(#gasGrad)" strokeWidth={2} dot={false} />
              {totalIncome > 0 && <Area type="monotone" dataKey="Ingresos" stroke="#10b981" fill="url(#ingGrad)" strokeWidth={2} dot={false} strokeDasharray="4 4" />}
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        {/* Bar comparison */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
          <Card title="Comparativa por Categoría" subtitle={`${formatMonthKey(activeMonth)} vs mes anterior`}>
            {catComparison.length === 0 ? (
              <EmptyState icon="📊" title="Sin datos para comparar" />
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={catComparison} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                  <XAxis type="number" tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fill: "#475569", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: "#94a3b8", fontSize: 10 }} axisLine={false} tickLine={false} width={90} />
                  <Tooltip content={<CTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
                  <Bar dataKey="Mes actual" fill="#6366f1" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="Mes anterior" fill="#334155" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Savings rate line */}
          <Card title="Tasa de Ahorro" subtitle="% del ingreso ahorrado (últimos 6 meses)">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={savingsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                <XAxis dataKey="name" tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: "#475569", fontSize: 11 }} axisLine={false} tickLine={false} domain={[0, 100]} />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div style={TOOLTIP_STYLE}>
                        <p style={{ fontWeight: 600, color: "#94a3b8" }}>{label}</p>
                        <p style={{ color: "#10b981" }}>Ahorro: {payload[0].value}%</p>
                      </div>
                    );
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="Tasa de ahorro (%)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ fill: "#10b981", r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Radar */}
        {radarData.length >= 3 && (
          <Card title="Radar de Categorías" subtitle="Distribución de gastos del mes actual">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 11 }} />
                <PolarRadiusAxis tick={{ fill: "#475569", fontSize: 9 }} />
                <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.25} strokeWidth={2} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    return (
                      <div style={TOOLTIP_STYLE}>
                        <p style={{ color: "#94a3b8" }}>{payload[0].payload.subject}</p>
                        <p style={{ color: "#6366f1", fontWeight: 700 }}>{formatCurrency(Number(payload[0].value))}</p>
                      </div>
                    );
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        )}
      </div>
    </div>
  );
}
