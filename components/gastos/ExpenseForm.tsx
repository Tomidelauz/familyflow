"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Save } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useFamilyStore } from "@/store/familyStore";
import { getCategories, EXPENSE_TYPE_LABELS } from "@/lib/constants";
import type { CategoryId, Household, MemberId, ExpenseType } from "@/types";
import { getCurrentMonthKey } from "@/lib/utils";

interface ExpenseFormProps {
  isOpen: boolean;
  onClose: () => void;
  editId?: string;
}

export default function ExpenseForm({ isOpen, onClose, editId }: ExpenseFormProps) {
  const { addExpense, updateExpense, expenses, members, activeMonth, settings } = useFamilyStore();

  const categories = getCategories(settings.accountType);
  const locations = settings.locations;

  const editing = editId ? expenses.find((e) => e.id === editId) : null;

  const today = new Date().toISOString().split("T")[0];
  const defaultDate = activeMonth !== getCurrentMonthKey()
    ? `${activeMonth}-01`
    : today;

  const [form, setForm] = useState({
    amount: editing ? String(editing.amount) : "",
    categoryId: (editing?.categoryId ?? categories[0]?.id ?? "") as CategoryId,
    description: editing?.description ?? "",
    date: editing?.date ?? defaultDate,
    household: (editing?.household ?? locations[0]?.id ?? "") as Household,
    memberId: (editing?.memberId ?? members[0]?.id ?? "") as MemberId,
    type: (editing?.type ?? "variable") as ExpenseType,
    notes: editing?.notes ?? "",
    paid: editing?.paid ?? false,
  });

  const setField = <K extends keyof typeof form>(key: K, val: typeof form[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(form.amount.replace(",", "."));
    if (isNaN(amount) || amount <= 0) return;

    const expenseData = {
      amount,
      categoryId: form.categoryId,
      description: form.description || (categories.find((c) => c.id === form.categoryId)?.name ?? "Gasto"),
      date: form.date,
      household: form.household,
      memberId: form.memberId,
      type: form.type,
      notes: form.notes,
      paid: form.paid,
    };

    if (editing) {
      updateExpense(editId!, expenseData);
    } else {
      addExpense(expenseData);
    }
    onClose();
    if (!editing) resetForm();
  };

  const resetForm = () =>
    setForm({
      amount: "",
      categoryId: categories[0]?.id ?? "",
      description: "",
      date: defaultDate,
      household: locations[0]?.id ?? "",
      memberId: members[0]?.id ?? "",
      type: "variable",
      notes: "",
      paid: false,
    });

  const fieldLabel = (text: string) => (
    <label className="fl-label">{text}</label>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editing ? "✏️ Editar Gasto" : "➕ Nuevo Gasto"}
    >
      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gap: 16 }}>

          {/* Amount */}
          <div className="fl-group">
            {fieldLabel("Monto ($)")}
            <div style={{ position: "relative" }}>
              <span style={{
                position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
                color: "#6366f1", fontWeight: 700, fontSize: 16,
              }}>$</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) => setField("amount", e.target.value)}
                className="ff-input"
                style={{ paddingLeft: 28, fontSize: 18, fontWeight: 700 }}
                placeholder="0"
                required
                autoFocus
              />
            </div>
          </div>

          {/* Category + Type row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="fl-group">
              {fieldLabel("Categoría")}
              <select
                className="ff-input ff-select"
                value={form.categoryId}
                onChange={(e) => setField("categoryId", e.target.value as CategoryId)}
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.icon} {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="fl-group">
              {fieldLabel("Tipo")}
              <select
                className="ff-input ff-select"
                value={form.type}
                onChange={(e) => setField("type", e.target.value as ExpenseType)}
              >
                {Object.entries(EXPENSE_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div className="fl-group">
            {fieldLabel("Descripción (opcional)")}
            <input
              type="text"
              className="ff-input"
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="Ej: Supermercado del viernes..."
            />
          </div>

          {/* Household + Member row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div className="fl-group">
              {fieldLabel(settings.accountType === "empresa" ? "Sucursal / Lugar" : "Ubicación / Hogar")}
              <select
                className="ff-input ff-select"
                value={form.household}
                onChange={(e) => setField("household", e.target.value as Household)}
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.icon} {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="fl-group">
              {fieldLabel(settings.accountType === "empresa" ? "Integrante" : "Persona")}
              <select
                className="ff-input ff-select"
                value={form.memberId}
                onChange={(e) => setField("memberId", e.target.value as MemberId)}
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.avatar} {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date */}
          <div className="fl-group">
            {fieldLabel("Fecha")}
            <input
              type="date"
              className="ff-input"
              value={form.date}
              onChange={(e) => setField("date", e.target.value)}
              required
            />
          </div>

          {/* Notes */}
          <div className="fl-group">
            {fieldLabel("Notas (opcional)")}
            <textarea
              className="ff-input"
              value={form.notes}
              onChange={(e) => setField("notes", e.target.value)}
              placeholder="Aclaraciones adicionales..."
              rows={2}
              style={{ resize: "none" }}
            />
          </div>

          {/* Paid toggle */}
          <div
            className="flex items-center justify-between p-3 rounded-xl"
            style={{
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <span style={{ fontSize: 14, color: "#94a3b8" }}>Marcar como pagado</span>
            <button
              type="button"
              onClick={() => setField("paid", !form.paid)}
              className="transition-all"
              style={{
                width: 44,
                height: 24,
                borderRadius: 12,
                background: form.paid ? "#6366f1" : "rgba(255,255,255,0.1)",
                border: "none",
                cursor: "pointer",
                position: "relative",
                transition: "background 0.3s",
              }}
            >
              <motion.div
                animate={{ x: form.paid ? 22 : 2 }}
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: "50%",
                  background: "white",
                  position: "absolute",
                  top: 2,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.3)",
                }}
              />
            </button>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              <Save size={15} />
              {editing ? "Guardar cambios" : "Agregar gasto"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
