"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import Header from "@/components/layout/Header";
import Modal from "@/components/ui/Modal";
import { Card, EmptyState, ProgressBar } from "@/components/ui/index";
import { useFamilyStore, selectExpensesByMember, selectTotalIncome } from "@/store/familyStore";
import { formatCurrency } from "@/lib/utils";
import type { MemberId, FamilyMember, Income } from "@/types";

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
    <Modal isOpen={isOpen} onClose={onClose} title={editIncome ? "✏️ Editar Ingreso" : "💰 Agregar Ingreso"} size="sm">
      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gap: 14 }}>
          <div className="fl-group">
            <label className="fl-label">Fuente / Descripción</label>
            <input
              required
              autoFocus
              className="ff-input"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Ej: Sueldo policía, Sueldo docente..."
            />
          </div>
          <div className="fl-group">
            <label className="fl-label">Monto mensual ($)</label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6366f1", fontWeight: 700 }}>$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                className="ff-input"
                style={{ paddingLeft: 24 }}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-1">
            <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">
              <Plus size={14} />
              {editIncome ? "Guardar" : "Agregar"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

function MemberCard({ member }: { member: FamilyMember }) {
  const { expenses, activeMonth, removeIncome, members } = useFamilyStore();
  const [incomeModal, setIncomeModal] = useState(false);
  const [editIncome, setEditIncome] = useState<Income | undefined>();

  const byMember = selectExpensesByMember(expenses, activeMonth);
  const spent = byMember[member.id] ?? 0;
  const income = member.incomes.reduce((s, i) => s + i.amount, 0);
  const balance = income - spent;
  const totalFamilySpent = Object.values(byMember).reduce((s, v) => s + v, 0) || 1;
  const spentShare = (spent / totalFamilySpent) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
      whileHover={{ y: -2 }}
    >
      {/* Header */}
      <div
        className="p-5"
        style={{
          background: `linear-gradient(135deg, ${member.color}18, ${member.color}08)`,
          borderBottom: `1px solid ${member.color}20`,
        }}
      >
        <div className="flex items-center gap-4">
          <div
            className="flex items-center justify-center rounded-2xl text-3xl flex-shrink-0"
            style={{
              width: 60,
              height: 60,
              background: `${member.color}20`,
              border: `2px solid ${member.color}40`,
              boxShadow: `0 0 20px ${member.color}30`,
            }}
          >
            {member.avatar}
          </div>
          <div>
            <h3 style={{ fontSize: 18, fontWeight: 700, color: "#f1f5f9" }}>{member.name}</h3>
            <p style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{member.role}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        {[
          { label: "Ingresos", value: formatCurrency(income), color: "#10b981" },
          { label: "Gastado", value: formatCurrency(spent), color: "#f43f5e" },
          { label: "Balance", value: formatCurrency(balance), color: balance >= 0 ? "#10b981" : "#f43f5e" },
        ].map((s) => (
          <div key={s.label} className="p-4 text-center" style={{ borderRight: "1px solid rgba(255,255,255,0.04)" }}>
            <div style={{ fontSize: 15, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Spent share */}
      <div className="p-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
        <div className="flex justify-between mb-2">
          <span style={{ fontSize: 12, color: "#475569" }}>Participación en gastos</span>
          <span style={{ fontSize: 12, fontWeight: 600, color: member.color }}>{spentShare.toFixed(1)}%</span>
        </div>
        <ProgressBar value={spentShare} max={100} color={member.color} height={5} animated />
      </div>

      {/* Incomes */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-3">
          <span style={{ fontSize: 13, fontWeight: 600, color: "#94a3b8" }}>Fuentes de ingreso</span>
          <button
            className="btn-secondary"
            style={{ padding: "4px 10px", fontSize: 12 }}
            onClick={() => { setEditIncome(undefined); setIncomeModal(true); }}
          >
            <Plus size={12} /> Agregar
          </button>
        </div>

        {member.incomes.length === 0 ? (
          <p style={{ fontSize: 13, color: "#334155", textAlign: "center", padding: "12px 0" }}>Sin ingresos cargados</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {member.incomes.map((income) => (
              <div
                key={income.id}
                className="flex items-center justify-between p-3 rounded-lg"
                style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}
              >
                <span style={{ fontSize: 13, color: "#94a3b8" }}>{income.source}</span>
                <div className="flex items-center gap-3">
                  <span style={{ fontSize: 14, fontWeight: 700, color: "#10b981" }}>{formatCurrency(income.amount)}</span>
                  <button
                    onClick={() => { setEditIncome(income); setIncomeModal(true); }}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#475569", padding: 2 }}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => removeIncome(member.id, income.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "#ef4444", padding: 2 }}
                  >
                    <X size={13} />
                  </button>
                </div>
              </div>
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



export default function FamiliaPage() {
  const { members, expenses, activeMonth } = useFamilyStore();
  const totalIncome = members.reduce((s, m) => s + m.incomes.reduce((s2, i) => s2 + i.amount, 0), 0);
  const totalSpent = expenses.filter((e) => e.date.startsWith(activeMonth)).reduce((s, e) => s + e.amount, 0);

  return (
    <div>
      <Header title="Perfiles Familiares" subtitle="Ingresos, gastos y balance de cada miembro" />

      <div style={{ padding: 24 }}>
        {/* Family summary */}
        <div
          className="glass-card p-5 mb-6"
          style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.08), rgba(139,92,246,0.05))",
            borderTop: "1px solid rgba(99,102,241,0.2)",
          }}
        >
          <div className="flex items-center gap-4 flex-wrap">
            <span style={{ fontSize: 40 }}>👨‍👩‍👦‍👦</span>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: 20, fontWeight: 800, color: "#f1f5f9" }}>Núcleo Familiar</h2>
              <p style={{ fontSize: 13, color: "#475569" }}>Pehuajó + La Plata · 4 miembros activos</p>
            </div>
            <div className="flex gap-8">
              <div className="text-center">
                <div style={{ fontSize: 22, fontWeight: 800, color: "#10b981" }}>{formatCurrency(totalIncome)}</div>
                <div style={{ fontSize: 11, color: "#475569" }}>Ingresos totales</div>
              </div>
              <div className="text-center">
                <div style={{ fontSize: 22, fontWeight: 800, color: "#f43f5e" }}>{formatCurrency(totalSpent)}</div>
                <div style={{ fontSize: 11, color: "#475569" }}>Gastos del mes</div>
              </div>
              <div className="text-center">
                <div style={{ fontSize: 22, fontWeight: 800, color: totalIncome - totalSpent >= 0 ? "#10b981" : "#f43f5e" }}>
                  {formatCurrency(totalIncome - totalSpent)}
                </div>
                <div style={{ fontSize: 11, color: "#475569" }}>Balance neto</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 20 }}>
          {members.map((member) => (
            <MemberCard key={member.id} member={member} />
          ))}
        </div>
      </div>
    </div>
  );
}
