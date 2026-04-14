"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  Briefcase, 
  User, 
  ArrowRight, 
  MapPin, 
  Plus, 
  X,
  CheckCircle2,
  Sparkles
} from "lucide-react";
import { useFamilyStore } from "@/store/familyStore";
import { generateId } from "@/lib/utils";
import type { Location } from "@/types";

export default function WelcomeModal() {
  const { settings, updateSettings } = useFamilyStore();
  
  // Condición para mostrar el modal: que no haya seleccionado tipo de cuenta
  const isOpen = settings.accountType === null;
  
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState<"familia" | "empresa" | "personal" | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [newLocationName, setNewLocationName] = useState("");

  if (!isOpen) return null;

  const handleNextStep = () => {
    if (step === 1 && selectedType) {
      // Sugerir locaciones iniciales según el tipo
      if (selectedType === "familia") {
        setLocations([{ id: generateId(), name: "Hogar Principal", icon: "🏠" }]);
      } else if (selectedType === "empresa") {
        setLocations([{ id: generateId(), name: "Oficina Central", icon: "🏢" }]);
      } else {
        setLocations([{ id: generateId(), name: "Personal", icon: "👤" }]);
      }
      setStep(2);
    }
  };

  const addLocation = () => {
    if (!newLocationName.trim()) return;
    const icons: Record<string, string> = {
      familia: "🏠",
      empresa: "🏢",
      personal: "👤"
    };
    setLocations([
      ...locations, 
      { id: generateId(), name: newLocationName.trim(), icon: icons[selectedType!] || "📍" }
    ]);
    setNewLocationName("");
  };

  const removeLocation = (id: string) => {
    setLocations(locations.filter(l => l.id !== id));
  };

  const handleFinish = () => {
    if (locations.length === 0) return;
    
    updateSettings({
      accountType: selectedType,
      locations: locations,
      familyName: selectedType === "familia" ? "Mi Familia" : 
                  selectedType === "empresa" ? "Mi Empresa" : "Mis Finanzas"
    });
  };

  const types = [
    { 
      id: "familia", 
      title: "Familia / Hogar", 
      desc: "Gestión compartida de gastos, ahorros e integrantes del hogar.",
      icon: <Users size={32} />,
      color: "#6366f1"
    },
    { 
      id: "empresa", 
      title: "Empresa / Negocio", 
      desc: "Control profesional de proveedores, sueldos, marketing e impuestos.",
      icon: <Briefcase size={32} />,
      color: "#10b981"
    },
    { 
      id: "personal", 
      title: "Uso Personal", 
      desc: "Asesoría financiera para tus gastos individuales e inversiones.",
      icon: <User size={32} />,
      color: "#f59e0b"
    }
  ];

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 500,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        backdropFilter: "blur(12px)",
        background: "rgba(2, 6, 23, 0.8)",
      }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: 600,
          background: "rgba(15, 23, 42, 0.95)",
          border: "1px solid rgba(99, 102, 241, 0.2)",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 40px rgba(99, 102, 241, 0.1)",
          overflow: "hidden",
          position: "relative"
        }}
      >
        {/* Decorative corner */}
        <div style={{
          position: "absolute",
          top: -40,
          right: -40,
          width: 120,
          height: 120,
          background: "radial-gradient(circle, rgba(99,102,241,0.15) 0%, transparent 70%)",
          pointerEvents: "none"
        }} />

        <div style={{ padding: "40px 32px" }}>
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div
                key="step1"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 20, opacity: 0 }}
              >
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                  <div style={{ 
                    display: "inline-flex", 
                    padding: "10px 16px", 
                    borderRadius: "full", 
                    background: "rgba(99,102,241,0.1)", 
                    color: "#818cf8",
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: 16
                  }}>
                    <Sparkles size={14} style={{ marginRight: 8 }} /> Bienvenido a FamilyFlow
                  </div>
                  <h2 style={{ fontSize: 28, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.5px" }}>
                    ¿Cómo vas a usar la app?
                  </h2>
                  <p style={{ color: "#94a3b8", marginTop: 8, fontSize: 15 }}>
                    Seleccioná tu entorno para que preparemos las mejores categorías para vos.
                  </p>
                </div>

                <div style={{ display: "grid", gap: 16 }}>
                  {types.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => setSelectedType(t.id as any)}
                      style={{
                        padding: 20,
                        borderRadius: 20,
                        background: selectedType === t.id ? "rgba(99,102,241,0.08)" : "rgba(255,255,255,0.02)",
                        border: `2px solid ${selectedType === t.id ? t.color : "rgba(255,255,255,0.05)"}`,
                        display: "flex",
                        alignItems: "center",
                        gap: 20,
                        textAlign: "left",
                        cursor: "pointer",
                        width: "100%",
                        transition: "all 0.2s ease"
                      }}
                    >
                      <div style={{
                        width: 60,
                        height: 60,
                        borderRadius: 16,
                        background: `${t.color}15`,
                        color: t.color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: `0 0 20px ${t.color}10`
                      }}>
                        {t.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9" }}>{t.title}</h4>
                        <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{t.desc}</p>
                      </div>
                      {selectedType === t.id && (
                        <CheckCircle2 size={24} color={t.color} />
                      )}
                    </button>
                  ))}
                </div>

                <button
                  disabled={!selectedType}
                  onClick={handleNextStep}
                  className="btn-primary"
                  style={{
                    width: "100%",
                    marginTop: 32,
                    height: 54,
                    fontSize: 16,
                    fontWeight: 700,
                    opacity: selectedType ? 1 : 0.5,
                    pointerEvents: selectedType ? "auto" : "none"
                  }}
                >
                  Continuar <ArrowRight size={18} style={{ marginLeft: 8 }} />
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="step2"
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -20, opacity: 0 }}
              >
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                  <h2 style={{ fontSize: 28, fontWeight: 800, color: "#f1f5f9", letterSpacing: "-0.5px" }}>
                    Configurá tus locaciones
                  </h2>
                  <p style={{ color: "#94a3b8", marginTop: 8, fontSize: 15 }}>
                    ¿En qué lugares realizás gastos? (Ej: {selectedType === "empresa" ? "Sucursal Centro, Depósito" : "Casa Pehuajó, Depto La Plata"})
                  </p>
                </div>

                <div style={{ display: "grid", gap: 12, marginBottom: 24 }}>
                  {locations.map((loc) => (
                    <div
                      key={loc.id}
                      style={{
                        padding: "12px 16px",
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: 12,
                        display: "flex",
                        alignItems: "center",
                        gap: 12
                      }}
                    >
                      <MapPin size={18} color="#818cf8" />
                      <span style={{ flex: 1, color: "#f1f5f9", fontSize: 14, fontWeight: 600 }}>{loc.name}</span>
                      <button 
                        onClick={() => removeLocation(loc.id)}
                        style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", gap: 10, marginBottom: 32 }}>
                  <input
                    className="ff-input"
                    placeholder="Ej: Oficina Central"
                    value={newLocationName}
                    onChange={(e) => setNewLocationName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addLocation()}
                    style={{ flex: 1 }}
                  />
                  <button 
                    onClick={addLocation}
                    className="btn-secondary"
                    style={{ padding: "0 16px" }}
                  >
                    <Plus size={20} />
                  </button>
                </div>

                <div style={{ display: "flex", gap: 12 }}>
                  <button
                    onClick={() => setStep(1)}
                    style={{
                      flex: 1,
                      padding: "14px",
                      borderRadius: 12,
                      background: "rgba(255,255,255,0.05)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "#f1f5f9",
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    Atrás
                  </button>
                  <button
                    disabled={locations.length === 0}
                    onClick={handleFinish}
                    className="btn-primary"
                    style={{
                      flex: 2,
                      padding: "14px",
                      borderRadius: 12,
                      fontWeight: 700,
                      opacity: locations.length > 0 ? 1 : 0.5
                    }}
                  >
                    ¡Comenzar ahora!
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
