"use client";

import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Download, Upload, RotateCcw, Save } from "lucide-react";
import Header from "@/components/layout/Header";
import { Card } from "@/components/ui/index";
import { useFamilyStore } from "@/store/familyStore";
import { formatCurrency } from "@/lib/utils";

export default function ConfiguracionPage() {
  const {
    settings, updateSettings, members, updateMember,
    exportData, importData, resetAll,
    expenses, fixedExpenses, history,
  } = useFamilyStore();

  const [familyName, setFamilyName] = useState(settings.familyName);
  const [nameSaved, setNameSaved] = useState(false);
  const [memberNames, setMemberNames] = useState(() => {
    const obj: Record<string, string> = {};
    members.forEach((m) => (obj[m.id] = m.name));
    return obj;
  });
  const [memberRoles, setMemberRoles] = useState(() => {
    const obj: Record<string, string> = {};
    members.forEach((m) => (obj[m.id] = m.role));
    return obj;
  });
  const [membersSaved, setMembersSaved] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState("");
  const [exportMsg, setExportMsg] = useState("");

  const handleSaveGeneral = () => {
    updateSettings({ familyName });
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleSaveMembers = () => {
    members.forEach((m) => {
      updateMember({ ...m, name: memberNames[m.id] ?? m.name, role: memberRoles[m.id] ?? m.role });
    });
    setMembersSaved(true);
    setTimeout(() => setMembersSaved(false), 2000);
  };

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `familyflow-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportMsg("✅ Backup descargado");
    setTimeout(() => setExportMsg(""), 3000);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        importData(ev.target?.result as string);
        setImportMsg("✅ Datos importados correctamente");
      } catch {
        setImportMsg("❌ Error al importar el archivo");
      }
      setTimeout(() => setImportMsg(""), 3000);
    };
    reader.readAsText(file);
  };

  const handleResetAll = () => {
    if (confirm("⚠️ ¿Resetear TODOS los datos? Esto no se puede deshacer.")) {
      if (confirm("¿Estás seguro? Se borrarán todos los gastos, presupuestos e historial.")) {
        resetAll();
      }
    }
  };

  // Stats
  const totalExpenses = expenses.length;
  const totalFixed = fixedExpenses.length;
  const totalHistory = history.length;
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div>
      <Header title="Configuración" subtitle="Personalización y administración de datos" />

      <div style={{ padding: 24 }}>
        {/* Stats overview */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
          {[
            { label: "Gastos cargados", value: String(totalExpenses), icon: "📊" },
            { label: "Gastos fijos", value: String(totalFixed), icon: "📌" },
            { label: "Meses archivados", value: String(totalHistory), icon: "📚" },
            { label: "Total registrado", value: formatCurrency(totalSpent), icon: "💰" },
          ].map((s) => (
            <div key={s.label} className="glass-card p-4 text-center">
              <div style={{ fontSize: 24, marginBottom: 8 }}>{s.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 800, color: "#6366f1" }}>{s.value}</div>
              <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>
          {/* General settings */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <Card
              title="⚙️ Configuración General"
              subtitle="Nombre y preferencias de la aplicación"
              action={
                <button
                  className={nameSaved ? "btn-secondary" : "btn-primary"}
                  onClick={handleSaveGeneral}
                  style={{ fontSize: 12, padding: "6px 14px" }}
                >
                  <Save size={12} />
                  {nameSaved ? "✓ Listo" : "Guardar"}
                </button>
              }
            >
              <div style={{ display: "grid", gap: 14 }}>
                <div>
                  <label className="fl-label">Nombre de la familia</label>
                  <input
                    className="ff-input"
                    value={familyName}
                    onChange={(e) => setFamilyName(e.target.value)}
                    placeholder="Ej: Familia García"
                  />
                </div>

                <div>
                  <label className="fl-label">Moneda</label>
                  <div
                    className="ff-input flex items-center gap-2"
                    style={{ cursor: "not-allowed", opacity: 0.6 }}
                  >
                    <span>🇦🇷</span>
                    <span>Peso Argentino (ARS)</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl" style={{ background: "rgba(99,102,241,0.06)", border: "1px solid rgba(99,102,241,0.12)" }}>
                  <p style={{ fontSize: 12, color: "#818cf8" }}>
                    💡 El sistema usa formato de moneda argentina: $1.234.567
                  </p>
                </div>
              </div>
            </Card>

            {/* Data management */}
            <Card title="💾 Gestión de Datos" subtitle="Backup, importar y resetear">
              <div style={{ display: "grid", gap: 12 }}>
                <div>
                  <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>
                    Exportá todos tus datos como archivo JSON para hacer un backup seguro.
                  </p>
                  <button className="btn-secondary w-full" style={{ width: "100%", justifyContent: "center" }} onClick={handleExport}>
                    <Download size={14} />
                    Exportar backup (.json)
                  </button>
                  {exportMsg && <p style={{ fontSize: 12, color: "#10b981", marginTop: 6 }}>{exportMsg}</p>}
                </div>

                <div className="divider" />

                <div>
                  <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>
                    Restaurar datos desde un backup JSON previamente exportado.
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleImport}
                    style={{ display: "none" }}
                  />
                  <button
                    className="btn-secondary w-full"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload size={14} />
                    Importar backup (.json)
                  </button>
                  {importMsg && <p style={{ fontSize: 12, color: importMsg.includes("✅") ? "#10b981" : "#f43f5e", marginTop: 6 }}>{importMsg}</p>}
                </div>

                <div className="divider" />

                <div>
                  <p style={{ fontSize: 13, color: "#94a3b8", marginBottom: 8 }}>
                    ⚠️ Zona de peligro: borra todos los datos permanentemente.
                  </p>
                  <button
                    className="btn-danger"
                    style={{ width: "100%", justifyContent: "center" }}
                    onClick={handleResetAll}
                  >
                    <RotateCcw size={14} />
                    Resetear todos los datos
                  </button>
                </div>
              </div>
            </Card>
          </div>

          {/* Members config */}
          <Card
            title="👥 Personalizar Miembros"
            subtitle="Editá nombres y roles"
            action={
              <button
                className={membersSaved ? "btn-secondary" : "btn-primary"}
                onClick={handleSaveMembers}
                style={{ fontSize: 12, padding: "6px 14px" }}
              >
                <Save size={12} />
                {membersSaved ? "✓ Guardado" : "Guardar"}
              </button>
            }
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {members.map((member, i) => (
                <motion.div
                  key={member.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="p-4 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.05)" }}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div
                      className="flex items-center justify-center rounded-xl text-2xl"
                      style={{
                        width: 44,
                        height: 44,
                        background: `${member.color}18`,
                        border: `1px solid ${member.color}30`,
                      }}
                    >
                      {member.avatar}
                    </div>
                    <div style={{ flex: 1, display: "grid", gap: 6 }}>
                      <input
                        className="ff-input"
                        style={{ padding: "6px 10px", fontSize: 14, fontWeight: 600 }}
                        value={memberNames[member.id] ?? member.name}
                        onChange={(e) =>
                          setMemberNames((p) => ({ ...p, [member.id]: e.target.value }))
                        }
                        placeholder="Nombre"
                      />
                      <input
                        className="ff-input"
                        style={{ padding: "6px 10px", fontSize: 12 }}
                        value={memberRoles[member.id] ?? member.role}
                        onChange={(e) =>
                          setMemberRoles((p) => ({ ...p, [member.id]: e.target.value }))
                        }
                        placeholder="Rol / Ocupación"
                      />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-8" style={{ color: "#1e293b", fontSize: 13 }}>
          <p>FamilyFlow · Desarrollado con ❤️ para la familia · Todos los datos se guardan localmente en tu navegador</p>
        </div>
      </div>
    </div>
  );
}
