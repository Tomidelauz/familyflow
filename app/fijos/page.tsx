"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Download, Upload, Pin } from "lucide-react";
import Header from "@/components/layout/Header";
import Modal from "@/components/ui/Modal";
import { Card, EmptyState, Badge } from "@/components/ui/index";
import { useFamilyStore } from "@/store/familyStore";
import { getCategories, EXPENSE_TYPE_LABELS } from "@/lib/constants";
import { formatCurrency, generateId, formatMonthKey } from "@/lib/utils";
import type { CategoryId, Household, MemberId, FixedExpense } from "@/types";

function FixedForm({
  isOpen,
  onClose,
  editId,
}: {
  isOpen: boolean;
  onClose: () => void;
  editId?: string;
}) {
  const { addFixedExpense, updateFixedExpense, fixedExpenses, members, settings } = useFamilyStore();
  const categories = getCategories(settings.accountType);
  const locations = settings.locations;
  const editing = editId ? fixedExpenses.find((f) => f.id === editId) : null;

  const [form, setForm] = useState({
    name: editing?.name ?? "",
    amount: editing ? String(editing.amount) : "",
    categoryId: (editing?.categoryId ?? categories[0]?.id ?? "") as CategoryId,
    household: (editing?.household ?? locations[0]?.id ?? "") as Household,
    memberId: (editing?.memberId ?? members[0]?.id ?? "") as MemberId,
    dueDay: editing?.dueDay ?? 1,
    notes: editing?.notes ?? "",
    active: editing?.active ?? true,
  });

  const set = <K extends keyof typeof form>(k: K, v: typeof form[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(form.amount.replace(",", "."));
    if (isNaN(amount) || amount <= 0) return;

    const data = {
      name: form.name,
      amount,
      categoryId: form.categoryId,
      household: form.household,
      memberId: form.memberId,
      dueDay: form.dueDay,
      notes: form.notes,
      active: form.active,
    };

    if (editing) updateFixedExpense(editId!, data);
    else addFixedExpense(data);

    onClose();
  };

  const label = (t: string) => <label className="fl-label">{t}</label>;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={editing ? "✏️ Editar Gasto Fijo" : "📌 Nuevo Gasto Fijo"}>
      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gap: 14 }}>
          <div className="fl-group">
            {label("Nombre del gasto")}
            <input
              required
              className="ff-input"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Ej: Alquiler La Plata, Luz Pehuajó..."
              autoFocus
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="fl-group">
              {label("Monto mensual ($)")}
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#6366f1", fontWeight: 700 }}>$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  className="ff-input"
                  style={{ paddingLeft: 24 }}
                  value={form.amount}
                  onChange={(e) => set("amount", e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="fl-group">
              {label("Día de vencimiento")}
              <input
                type="number"
                min={1}
                max={31}
                className="ff-input"
                value={form.dueDay}
                onChange={(e) => set("dueDay", parseInt(e.target.value))}
              />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="fl-group">
              {label("Categoría")}
              <select className="ff-input ff-select" value={form.categoryId} onChange={(e) => set("categoryId", e.target.value as CategoryId)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </div>
            <div className="fl-group">
              {label(settings.accountType === "empresa" ? "Sucursal / Lugar" : "Ubicación / Hogar")}
              <select className="ff-input ff-select" value={form.household} onChange={(e) => set("household", e.target.value as Household)}>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>{loc.icon} {loc.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="fl-group">
            {label(settings.accountType === "empresa" ? "Integrante responsable" : "Persona responsable")}
            <select className="ff-input ff-select" value={form.memberId} onChange={(e) => set("memberId", e.target.value as MemberId)}>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.avatar} {m.name}</option>
              ))}
            </select>
          </div>

          <div className="fl-group">
            {label("Notas")}
            <input className="ff-input" value={form.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Aclaraciones..." />
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
            <button type="submit" className="btn-primary">
              <Pin size={14} />
              {editing ? "Guardar" : "Agregar fijo"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export default function FijosPage() {
  const { fixedExpenses, deleteFixedExpense, updateFixedExpense, importFixedToMonth, activeMonth, members, settings } = useFamilyStore();
  const categories = getCategories(settings.accountType);
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState<string | undefined>();
  const [importing, setImporting] = useState(false);

  const handleEdit = (id: string) => {
    setEditId(id);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditId(undefined);
  };

  const handleImport = () => {
    setImporting(true);
    importFixedToMonth(activeMonth);
    setTimeout(() => setImporting(false), 1500);
  };

  const totalFixed = fixedExpenses.filter((f) => f.active).reduce((s, f) => s + f.amount, 0);
  const activeCount = fixedExpenses.filter((f) => f.active).length;

  return (
    <div>
      <Header title="Gastos Fijos" subtitle="Recurrentes mensuales — se importan automáticamente" />

      <div style={{ padding: 24 }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Total mensual fijo", value: formatCurrency(totalFixed), icon: "📌", color: "#6366f1" },
            { label: "Gastos activos", value: String(activeCount), icon: "✅", color: "#10b981", isMoney: false },
            { label: "Pausados", value: String(fixedExpenses.filter((f) => !f.active).length), icon: "⏸️", color: "#f59e0b", isMoney: false },
          ].map((s) => (
            <div key={s.label} className="glass-card p-5" style={{ borderTop: `1px solid ${s.color}30` }}>
              <div style={{ fontSize: 22 }}>{s.icon}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: "#f1f5f9", margin: "8px 0 4px" }}>{s.value}</div>
              <div style={{ fontSize: 12, color: "#475569" }}>{s.label}</div>
            </div>
          ))}
        </div>

        <Card
          title="Gastos Fijos Configurados"
          subtitle="Se importan automáticamente al inicio de cada mes"
          action={
            <div className="flex gap-2">
              <button
                className="btn-secondary"
                onClick={handleImport}
                disabled={importing}
                style={{ fontSize: 13 }}
              >
                <Download size={14} />
                {importing ? "Importando..." : `Importar a ${formatMonthKey(activeMonth)}`}
              </button>
              <button className="btn-primary" onClick={() => setFormOpen(true)}>
                <Plus size={14} />
                Nuevo Fijo
              </button>
            </div>
          }
          noPadding
        >
          <div style={{ padding: 20 }}>
            {fixedExpenses.length === 0 ? (
              <EmptyState
                icon="📌"
                title="Sin gastos fijos"
                description="Agregá tus gastos recurrentes (alquiler, luz, internet...) para importarlos cada mes automáticamente."
                action={
                  <button className="btn-primary" onClick={() => setFormOpen(true)}>
                    <Plus size={14} /> Agregar primer gasto fijo
                  </button>
                }
              />
            ) : (
              <div style={{ display: "grid", gap: 10 }}>
                <AnimatePresence>
                  {fixedExpenses.map((fe, i) => {
                    const cat = categories.find((c) => c.id === fe.categoryId) || categories[categories.length - 1];
                    const member = members.find((m) => m.id === fe.memberId);
                    const location = settings.locations.find(l => l.id === fe.household);
                    return (
                      <motion.div
                        key={fe.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ delay: i * 0.04 }}
                        className="flex items-center gap-4 p-4 rounded-xl transition-all"
                        style={{
                          background: fe.active ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.2)",
                          border: `1px solid ${fe.active ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.02)"}`,
                          opacity: fe.active ? 1 : 0.5,
                        }}
                      >
                        {/* Category icon */}
                        <div
                          className="flex items-center justify-center rounded-xl text-lg flex-shrink-0"
                          style={{
                            width: 44,
                            height: 44,
                            background: `${cat.color}15`,
                            border: `1px solid ${cat.color}30`,
                          }}
                        >
                          {cat.icon}
                        </div>

                        {/* Info */}
                        <div style={{ flex: 1 }}>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span style={{ fontWeight: 600, color: "#f1f5f9", fontSize: 14 }}>{fe.name}</span>
                            {!fe.active && (
                              <span className="badge" style={{ background: "rgba(100,116,139,0.2)", color: "#64748b", fontSize: 9 }}>
                                PAUSADO
                              </span>
                            )}
                          </div>
                          <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>
                            {cat.icon} {cat.name} · {location?.icon || "📍"} {location?.name || "Sin ubicación"} · {member?.avatar} {member?.name}
                            {fe.dueDay && ` · Vence día ${fe.dueDay}`}
                          </div>
                        </div>

                        {/* Amount */}
                        <div style={{ textAlign: "right", flexShrink: 0 }}>
                          <div style={{ fontWeight: 800, fontSize: 17, color: "#6366f1" }}>
                            {formatCurrency(fe.amount)}
                          </div>
                          <div style={{ fontSize: 11, color: "#475569" }}>por mes</div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => updateFixedExpense(fe.id, { active: !fe.active })}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              color: fe.active ? "#10b981" : "#475569",
                              padding: 4,
                            }}
                            title={fe.active ? "Pausar" : "Activar"}
                          >
                            {fe.active ? <ToggleRight size={22} /> : <ToggleLeft size={22} />}
                          </button>
                          <button
                            onClick={() => handleEdit(fe.id)}
                            style={{
                              padding: "6px 8px",
                              borderRadius: 8,
                              background: "rgba(99,102,241,0.1)",
                              border: "1px solid rgba(99,102,241,0.15)",
                              color: "#818cf8",
                              cursor: "pointer",
                            }}
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm("¿Eliminar este gasto fijo?")) deleteFixedExpense(fe.id);
                            }}
                            style={{
                              padding: "6px 8px",
                              borderRadius: 8,
                              background: "rgba(244,63,94,0.1)",
                              border: "1px solid rgba(244,63,94,0.15)",
                              color: "#fb7185",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </div>
        </Card>
      </div>

      <FixedForm isOpen={formOpen} onClose={handleClose} editId={editId} />
    </div>
  );
}
