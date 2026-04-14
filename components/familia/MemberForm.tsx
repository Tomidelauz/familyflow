"use client";

import React, { useState } from "react";
import { Plus, Save } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useFamilyStore } from "@/store/familyStore";
import type { FamilyMember } from "@/types";

interface MemberFormProps {
  isOpen: boolean;
  onClose: () => void;
  editId?: string;
}

const PRESET_COLORS = [
  "#6366f1", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6",
  "#3b82f6", "#06b6d4", "#f97316", "#ec4899", "#14b8a6",
];

const PRESET_AVATARS = [
  "👨", "👩", "👦", "👧", "👨‍🦳", "👩‍🦳", "👶", "🐶", "🐱",
  "👮", "👩‍🏫", "🧑‍🎓", "👨‍🔬", "🏠", "🌟",
];

export default function MemberForm({ isOpen, onClose, editId }: MemberFormProps) {
  const { addMember, updateMember, members, settings } = useFamilyStore();
  const isBusiness = settings.accountType === "empresa";
  
  const editing = editId ? members.find(m => m.id === editId) : null;

  const [form, setForm] = useState({
    name: editing?.name ?? "",
    role: editing?.role ?? "",
    avatar: editing?.avatar ?? (isBusiness ? "💼" : "👨"),
    color: editing?.color ?? PRESET_COLORS[0],
  });

  const setField = <K extends keyof typeof form>(key: K, val: typeof form[K]) =>
    setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    if (editing) {
      updateMember({ ...editing, ...form });
    } else {
      addMember({ ...form, incomes: [] });
    }
    
    onClose();
    if (!editing) {
      setForm({
        name: "",
        role: "",
        avatar: "👨",
        color: PRESET_COLORS[0],
      });
    }
  };

  const label = (t: string) => <label className="fl-label">{t}</label>;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editing ? "✏️ Editar Integrante" : "➕ Nuevo Integrante"}
    >
      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gap: 16 }}>
          
          <div className="fl-group">
            {label("Nombre")}
            <input
              required
              autoFocus
              className="ff-input"
              value={form.name}
              onChange={(e) => setField("name", e.target.value)}
              placeholder={isBusiness ? "Ej: Nombre empleado / Cargo" : "Ej: Juan, Mamá..."}
            />
          </div>

          <div className="fl-group">
            {label("Rol o Etiqueta")}
            <input
              className="ff-input"
              value={form.role}
              onChange={(e) => setField("role", e.target.value)}
              placeholder={isBusiness ? "Ej: Gerente, Ventas, Admin..." : "Ej: Gasto compartido, Padre, Estudiante..."}
            />
          </div>

          <div className="fl-group">
            {label("Avatar (Emoji)")}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
              {PRESET_AVATARS.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setField("avatar", emoji)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    fontSize: 20,
                    border: form.avatar === emoji ? "2px solid #6366f1" : "1px solid rgba(255,255,255,0.1)",
                    background: form.avatar === emoji ? "rgba(99,102,241,0.1)" : "rgba(255,255,255,0.03)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {emoji}
                </button>
              ))}
              <input
                type="text"
                className="ff-input"
                style={{ width: "60%", height: 40, padding: "0 12px", border: "1px solid rgba(255,255,255,0.1)" }}
                placeholder="Otro emoji..."
                value={PRESET_AVATARS.includes(form.avatar) ? "" : form.avatar}
                onChange={(e) => {
                  const val = e.target.value;
                  // solo toma el último caracter si escriben varios o un emoji nuevo
                  const newEmoji = val ? Array.from(val).pop()! : "👨";
                  setField("avatar", newEmoji);
                }}
              />
            </div>
          </div>

          <div className="fl-group">
            {label("Color Identificador")}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 4 }}>
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setField("color", color)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    background: color,
                    border: form.color === color ? "3px solid white" : "none",
                    boxShadow: form.color === color ? "0 0 0 1px rgba(255,255,255,0.2)" : "none",
                    cursor: "pointer",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {editing ? <Save size={15} /> : <Plus size={15} />}
              {editing ? "Guardar cambios" : "Agregar integrante"}
            </button>
          </div>

        </div>
      </form>
    </Modal>
  );
}
