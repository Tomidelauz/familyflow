"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, X, TrendingUp, TrendingDown, Wallet, Users, DollarSign, BarChart3 } from "lucide-react";
import Header from "@/components/layout/Header";
import Modal from "@/components/ui/Modal";
import { ProgressBar } from "@/components/ui/index";
import { useFamilyStore, selectExpensesByMember } from "@/store/familyStore";
import { formatCurrency } from "@/lib/utils";
import type { MemberId, FamilyMember, Income } from "@/types";
import MemberForm from "@/components/familia/MemberForm";

/* ─── Modal de ingreso ─────────────────────────────────────────────────── */

function IncomeForm({
  isOpen,
  onClose,
  memberId,
  editIncome,
}: {
  isOpen: boolean;
  onClose: () => void;
  memberId: MemberId;
  editIncome?: Income;
}) {
  const { addIncome, updateIncome } = useFamilyStore();
  const [source, setSource] = useState(editIncome?.source ?? "");
  const [amount, setAmount] = useState(editIncome ? String(editIncome.amount) : "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(amount.replace(",", "."));
    if (isNaN(amt) || amt <= 0 || !source.trim()) return;
    if (editIncome) {
      updateIncome(memberId, editIncome.id, source, amt);
    } else {
      addIncome(memberId, source, amt);
    }
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editIncome ? "Editar fuente de ingreso" : "Agregar fuente de ingreso"}
      size="sm"
    >
      <form onSubmit={handleSubmit}>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="fl-group">
            <label className="fl-label">Descripción / Fuente</label>
            <input
              required
              autoFocus
              className="ff-input"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Ej: Sueldo, jubilación, alquiler..."
            />
          </div>
          <div className="fl-group">
            <label className="fl-label">Monto mensual (ARS)</label>
            <div style={{ position: "relative" }}>
              <span
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#6366f1",
                  fontWeight: 700,
                  fontSize: 15,
                  pointerEvents: "none",
                }}
              >
                $
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                className="ff-input"
                style={{ paddingLeft: 28 }}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 4 }}>
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              <Plus size={14} />
              {editIncome ? "Guardar cambios" : "Agregar ingreso"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

/* ─── Chip de estadística ──────────────────────────────────────────────── */

function StatChip({
  label,
  value,
  color,
  icon: Icon,
}: {
  label: string;
  value: string;
  color: string;
  icon: React.ElementType;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "14px 8px",
        gap: 4,
      }}
    >
      <Icon size={14} color={color} style={{ opacity: 0.8 }} />
      <span
        style={{
          fontSize: 16,
          fontWeight: 800,
          color,
          letterSpacing: "-0.3px",
          lineHeight: 1,
        }}
      >
        {value}
      </span>
      <span
        style={{
          fontSize: 10,
          color: "#475569",
          textTransform: "uppercase",
          letterSpacing: "0.6px",
          fontWeight: 600,
        }}
      >
        {label}
      </span>
    </div>
  );
}

/* ─── Tarjeta de miembro ───────────────────────────────────────────────── */

function MemberCard({ member, index, onEdit }: { member: FamilyMember; index: number; onEdit: () => void }) {
  const { expenses, activeMonth, removeIncome, deleteMember } = useFamilyStore();
  const [incomeModal, setIncomeModal] = useState(false);
  const [editIncome, setEditIncome] = useState<Income | undefined>();

  const byMember = selectExpensesByMember(expenses, activeMonth);
  const spent = byMember[member.id] ?? 0;
  const income = member.incomes.reduce((s, i) => s + i.amount, 0);
  const balance = income - spent;
  const totalFamilySpent = Object.values(byMember).reduce((s, v) => s + v, 0) || 1;
  const spentShare = (spent / totalFamilySpent) * 100;
  const isPositive = balance >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className="glass-card"
      style={{ overflow: "hidden" }}
    >
      {/* Barra de color superior */}
      <div
        style={{
          height: 3,
          background: `linear-gradient(90deg, ${member.color}, ${member.color}60)`,
        }}
      />

      {/* Header del miembro */}
      <div
        style={{
          padding: "20px 20px 16px",
          background: `linear-gradient(135deg, ${member.color}12, transparent)`,
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          {/* Controles de edición (arriba a la derecha absoluto) */}
          <div style={{ position: "absolute", top: 12, right: 12, display: "flex", gap: 4 }}>
            <button
              onClick={onEdit}
              style={{ padding: 6, background: "rgba(255,255,255,0.05)", borderRadius: 8, color: "#94a3b8", cursor: "pointer", border: "none" }}
              title="Editar miembro"
            >
              <Pencil size={12} />
            </button>
            <button
              onClick={() => {
                if (confirm(`¿Eliminar a ${member.name}? Sus gastos se mantendrán pero no se podrán asociar nuevos a este miembro.`)) {
                  deleteMember(member.id);
                }
              }}
              style={{ padding: 6, background: "rgba(244,63,94,0.1)", borderRadius: 8, color: "#f43f5e", cursor: "pointer", border: "none" }}
              title="Eliminar miembro"
            >
              <X size={12} />
            </button>
          </div>

          {/* Avatar */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: `${member.color}1a`,
              border: `1.5px solid ${member.color}40`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              flexShrink: 0,
              boxShadow: `0 4px 16px ${member.color}20`,
            }}
          >
            {member.avatar}
          </div>

          {/* Nombre y rol */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: "#f1f5f9",
                letterSpacing: "-0.2px",
                lineHeight: 1.2,
              }}
            >
              {member.name}
            </h3>
            <p
              style={{
                fontSize: 12,
                color: "#64748b",
                marginTop: 3,
                fontWeight: 500,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
              }}
            >
              {member.role}
            </p>
          </div>

          {/* Badge balance */}
          <div
            style={{
              padding: "5px 10px",
              borderRadius: 8,
              background: isPositive ? "rgba(16,185,129,0.1)" : "rgba(244,63,94,0.1)",
              border: `1px solid ${isPositive ? "rgba(16,185,129,0.2)" : "rgba(244,63,94,0.2)"}`,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {isPositive ? (
              <TrendingUp size={12} color="#10b981" />
            ) : (
              <TrendingDown size={12} color="#f43f5e" />
            )}
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: isPositive ? "#10b981" : "#f43f5e",
              }}
            >
              {isPositive ? "+" : ""}
              {formatCurrency(balance)}
            </span>
          </div>
        </div>
      </div>

      {/* Stats rápidas */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <StatChip label="Ingresos" value={formatCurrency(income)} color="#10b981" icon={Wallet} />
        <div style={{ width: 1, background: "rgba(255,255,255,0.05)" }} />
        <StatChip label="Gastado" value={formatCurrency(spent)} color="#f43f5e" icon={TrendingDown} />
        <div style={{ width: 1, background: "rgba(255,255,255,0.05)" }} />
        <StatChip label="Balance" value={formatCurrency(balance)} color={isPositive ? "#10b981" : "#f43f5e"} icon={TrendingUp} />
      </div>

      {/* Barra de participación */}
      <div
        style={{
          padding: "12px 20px",
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 8,
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: "#475569",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Participación en gastos familiares
          </span>
          <span
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: member.color,
            }}
          >
            {spentShare.toFixed(1)}%
          </span>
        </div>
        <ProgressBar value={spentShare} max={100} color={member.color} height={5} animated />
      </div>

      {/* Fuentes de ingreso */}
      <div style={{ padding: "16px 20px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 12,
          }}
        >
          <h4
            style={{
              fontSize: 12,
              fontWeight: 700,
              color: "#64748b",
              textTransform: "uppercase",
              letterSpacing: "0.6px",
            }}
          >
            Fuentes de ingreso
          </h4>
          <button
            className="btn-secondary"
            style={{ padding: "5px 12px", fontSize: 12, gap: 5 }}
            onClick={() => {
              setEditIncome(undefined);
              setIncomeModal(true);
            }}
          >
            <Plus size={12} />
            Agregar
          </button>
        </div>

        {member.incomes.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "20px 0",
              color: "#334155",
              fontSize: 13,
            }}
          >
            <p style={{ fontSize: 22, marginBottom: 6, opacity: 0.4 }}>💸</p>
            <p>Sin ingresos registrados</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {member.incomes.map((inc) => (
              <motion.div
                key={inc.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.05)",
                  transition: "background 0.2s",
                }}
                whileHover={{ background: "rgba(255,255,255,0.04)" } as any}
              >
                <span
                  style={{
                    fontSize: 13,
                    color: "#94a3b8",
                    fontWeight: 500,
                    flex: 1,
                    minWidth: 0,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    paddingRight: 8,
                  }}
                >
                  {inc.source}
                </span>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 800,
                      color: "#10b981",
                      letterSpacing: "-0.3px",
                    }}
                  >
                    {formatCurrency(inc.amount)}
                  </span>
                  <button
                    onClick={() => {
                      setEditIncome(inc);
                      setIncomeModal(true);
                    }}
                    title="Editar ingreso"
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#475569",
                      padding: "3px",
                      display: "flex",
                      borderRadius: 6,
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#94a3b8")
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#475569")
                    }
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => removeIncome(member.id, inc.id)}
                    title="Eliminar ingreso"
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "#475569",
                      padding: "3px",
                      display: "flex",
                      borderRadius: 6,
                      transition: "color 0.2s",
                    }}
                    onMouseEnter={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#ef4444")
                    }
                    onMouseLeave={(e) =>
                      ((e.currentTarget as HTMLButtonElement).style.color = "#475569")
                    }
                  >
                    <X size={13} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <IncomeForm
        isOpen={incomeModal}
        onClose={() => setIncomeModal(false)}
        memberId={member.id}
        editIncome={editIncome}
      />
    </motion.div>
  );
}

/* ─── Página principal ─────────────────────────────────────────────────── */

export default function FamiliaPage() {
  const { members, expenses, activeMonth, settings } = useFamilyStore();
  const isBusiness = settings.accountType === "empresa";
  const isPersonal = settings.accountType === "personal";
  const [memberFormOpen, setMemberFormOpen] = useState(false);
  const [editMemberId, setEditMemberId] = useState<string | undefined>();

  const totalIncome = members.reduce(
    (s, m) => s + m.incomes.reduce((s2, i) => s2 + i.amount, 0),
    0
  );
  const totalSpent = expenses
    .filter((e) => e.date.startsWith(activeMonth))
    .reduce((s, e) => s + e.amount, 0);
  const balance = totalIncome - totalSpent;
  const savingsRate = totalIncome > 0 ? ((balance / totalIncome) * 100).toFixed(1) : "0.0";

  return (
    <div>
      <Header
        title={isBusiness ? "Equipo / Personal" : isPersonal ? "Mis Finanzas" : "Familia"}
        subtitle={isBusiness ? "Gestión de sueldos e ingresos de integrantes" : "Ingresos, gastos y balance de cada miembro"}
      />

      <div style={{ padding: "24px" }}>
        {members.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 24px",
              color: "#334155",
            }}
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring" }}
            >
              <div style={{ fontSize: 56, marginBottom: 16, filter: "drop-shadow(0 4px 12px rgba(99,102,241,0.2))" }}>
                <div style={{ display: "flex", justifyContent: "center", gap: 4, marginBottom: 16 }}>
                  {isBusiness ? <span style={{ fontSize: 48 }}>🏢</span> : <span style={{ fontSize: 48 }}>👨</span>}
                  <span style={{ fontSize: 48 }}>{isBusiness ? "💼" : "👩"}</span>
                  <span style={{ fontSize: 48 }}>{isBusiness ? "👥" : "👧"}</span>
                </div>
              </div>
              <h3 style={{ fontSize: 24, fontWeight: 800, color: "#f1f5f9", marginBottom: 12, letterSpacing: "-0.5px" }}>
                ¡Bienvenido a {settings.familyName}!
              </h3>
              <p style={{ fontSize: 15, color: "#94a3b8", maxWidth: 450, margin: "0 auto 32px auto", lineHeight: 1.6 }}>
                {isBusiness 
                  ? "Configurá a los integrantes de tu equipo o empleados para asignarles salarios, bonos y seguir su productividad financiera."
                  : "FamilyFlow está diseñado para gestionar todas tus finanzas. Empecemos desde cero: agregá a los integrantes para llevar un control detallado."}
              </p>
              <button
                className="btn-primary"
                onClick={() => {
                  setEditMemberId(undefined);
                  setMemberFormOpen(true);
                }}
                style={{
                  margin: "0 auto",
                  padding: "16px 28px",
                  fontSize: 16,
                  fontWeight: 700,
                  boxShadow: "0 4px 20px rgba(99,102,241,0.4)"
                }}
              >
                <Plus size={18} style={{ marginRight: 6 }} /> Comenzar a agregar personas
              </button>
            </motion.div>
          </div>
        ) : (
          <>
            {/* ── Panel resumen familiar ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="glass-card"
          style={{
            marginBottom: 24,
            overflow: "hidden",
            background:
              "linear-gradient(135deg, rgba(99,102,241,0.07) 0%, rgba(139,92,246,0.04) 100%)",
            borderColor: "rgba(99,102,241,0.15)",
          }}
        >
          {/* Línea decorativa superior */}
          <div
            style={{
              height: 2,
              background: "linear-gradient(90deg, #6366f1, #8b5cf6, #06b6d4)",
            }}
          />

          <div
            style={{
              padding: "20px 24px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            {/* Emoji + texto */}
            <div style={{ display: "flex", alignItems: "center", gap: 14, flex: 1 }}>
              <div
                style={{
                  fontSize: 36,
                  lineHeight: 1,
                  filter: "drop-shadow(0 4px 12px rgba(99,102,241,0.3))",
                }}
              >
                {isBusiness ? "🏢" : "👨‍👩‍👦‍👦"}
              </div>
              <div>
                <h2
                  style={{
                    fontSize: 18,
                    fontWeight: 800,
                    color: "#f1f5f9",
                    letterSpacing: "-0.3px",
                    lineHeight: 1.2,
                  }}
                >
                  {isBusiness ? "Tu Equipo / Personal" : "Núcleo Familiar"}
                </h2>
                <p
                  style={{
                    fontSize: 12,
                    color: "#64748b",
                    marginTop: 4,
                    fontWeight: 500,
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                >
                  {settings.locations.map(l => l.name).join(" · ")} · {members.length} integrantes
                </p>
              </div>
            </div>

            <div style={{ flex: "0 0 auto", display: "flex", alignItems: "center" }}>
              <button
                className="btn-primary"
                onClick={() => {
                  setEditMemberId(undefined);
                  setMemberFormOpen(true);
                }}
              >
                <Plus size={15} /> Nuevo Integrante
              </button>
            </div>

            {/* Stats */}
            <div
              style={{
                display: "flex",
                gap: 28,
                flexWrap: "wrap",
              }}
            >
              {[
                {
                  label: isBusiness ? "Nómina / Costos" : "Ingresos totales",
                  value: formatCurrency(totalIncome),
                  color: "#10b981",
                  icon: "💰",
                },
                {
                  label: "Gastos del mes",
                  value: formatCurrency(totalSpent),
                  color: "#f43f5e",
                  icon: "💸",
                },
                {
                  label: "Balance neto",
                  value: formatCurrency(balance),
                  color: balance >= 0 ? "#10b981" : "#f43f5e",
                  icon: balance >= 0 ? "📈" : "📉",
                },
                {
                  label: "Tasa de ahorro",
                  value: `${savingsRate}%`,
                  color: "#6366f1",
                  icon: "🐷",
                },
              ].map((s) => (
                <div key={s.label} style={{ textAlign: "center" }}>
                  <div
                    style={{
                      fontSize: 8,
                      marginBottom: 2,
                    }}
                  >
                    {s.icon}
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 800,
                      color: s.color,
                      letterSpacing: "-0.5px",
                      lineHeight: 1,
                    }}
                  >
                    {s.value}
                  </div>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#475569",
                      marginTop: 4,
                      fontWeight: 600,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* ── Grilla de miembros ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
            gap: 20,
          }}
        >
          {members.map((member, i) => (
            <MemberCard
              key={member.id}
              member={member}
              index={i}
              onEdit={() => {
                setEditMemberId(member.id);
                setMemberFormOpen(true);
              }}
            />
          ))}
        </div>
        </>
      )}
      </div>

      <MemberForm
        isOpen={memberFormOpen}
        onClose={() => {
          setMemberFormOpen(false);
          setEditMemberId(undefined);
        }}
        editId={editMemberId}
      />
    </div>
  );
}
