import type { Category, FamilyMember } from "@/types";

export const FAMILY_CATEGORIES: Category[] = [
  { id: "vivienda", name: "Vivienda / Alquiler", icon: "🏠", color: "#3b82f6" },
  { id: "servicios", name: "Luz, Gas, Agua", icon: "💡", color: "#eab308" },
  { id: "supermercado", name: "Supermercado", icon: "🛒", color: "#10b981" },
  { id: "salud", name: "Salud / Obra Social", icon: "⚕️", color: "#ef4444" },
  { id: "educacion", name: "Educación", icon: "📚", color: "#8b5cf6" },
  { id: "transporte", name: "Transporte / Nafta", icon: "🚗", color: "#f97316" },
  { id: "telefonia", name: "Telefonía / Internet", icon: "📱", color: "#0ea5e9" },
  { id: "salidas", name: "Salidas / Comida", icon: "🍕", color: "#ec4899" },
  { id: "ropa", name: "Indumentaria", icon: "👕", color: "#a855f7" },
  { id: "entretenimiento", name: "Entretenimiento", icon: "🎬", color: "#f43f5e" },
  { id: "mantenimiento", name: "Mantenimiento", icon: "🔧", color: "#64748b" },
  { id: "cuotas", name: "Tarjetas / Cuotas", icon: "💳", color: "#14b8a6" },
  { id: "mascotas", name: "Mascotas", icon: "🐶", color: "#84cc16" },
  { id: "otros", name: "Otros", icon: "📦", color: "#94a3b8" },
];

export const BUSINESS_CATEGORIES: Category[] = [
  { id: "insumos", name: "Insumos y Mercadería", icon: "📦", color: "#10b981" },
  { id: "sueldos", name: "Sueldos y Cargas Soc.", icon: "👥", color: "#3b82f6" },
  { id: "alquiler", name: "Alquiler / Expensas", icon: "🏢", color: "#8b5cf6" },
  { id: "servicios", name: "Servicios Básicos", icon: "💡", color: "#eab308" },
  { id: "impuestos", name: "Impuestos y Tasas", icon: "⚖️", color: "#ef4444" },
  { id: "marketing", name: "Marketing y Publicidad", icon: "🎯", color: "#f43f5e" },
  { id: "logistica", name: "Logística y Transporte", icon: "🚚", color: "#f97316" },
  { id: "equipamiento", name: "Equipamiento / Manten.", icon: "🔧", color: "#64748b" },
  { id: "seguros", name: "Seguros", icon: "🛡️", color: "#14b8a6" },
  { id: "profesionales", name: "Servicios Profesionales", icon: "💼", color: "#a855f7" },
  { id: "software", name: "Software e Infra.", icon: "💻", color: "#0ea5e9" },
  { id: "bancos", name: "Financiación / Bancos", icon: "🏦", color: "#6366f1" },
  { id: "viaticos", name: "Viáticos y Represent.", icon: "☕", color: "#ec4899" },
  { id: "otros", name: "Otros Gastos", icon: "📁", color: "#94a3b8" },
];

export const PERSONAL_CATEGORIES: Category[] = [
  { id: "alimentacion", name: "Alimentación", icon: "🥗", color: "#10b981" },
  { id: "vivienda", name: "Vivienda y Servicios", icon: "🏠", color: "#3b82f6" },
  { id: "transporte", name: "Transporte y Movilidad", icon: "🚗", color: "#f97316" },
  { id: "salud", name: "Salud y Bienestar", icon: "🧘", color: "#ef4444" },
  { id: "cuidado", name: "Ropa / Cuidado Personal", icon: "🧴", color: "#ec4899" },
  { id: "educacion", name: "Educación y Formación", icon: "📚", color: "#8b5cf6" },
  { id: "suscripciones", name: "Suscripciones / Software", icon: "💻", color: "#0ea5e9" },
  { id: "ocio", name: "Salidas y Ocio", icon: "🍻", color: "#f43f5e" },
  { id: "inversiones", name: "Ahorro e Inversiones", icon: "📈", color: "#14b8a6" },
  { id: "impuestos", name: "Seguros e Impuestos", icon: "⚖️", color: "#eab308" },
  { id: "mascotas", name: "Mascotas", icon: "🐾", color: "#84cc16" },
  { id: "otros", name: "Otros", icon: "📦", color: "#94a3b8" },
];

export function getCategories(accountType: string | null): Category[] {
  if (accountType === "empresa") return BUSINESS_CATEGORIES;
  if (accountType === "personal") return PERSONAL_CATEGORIES;
  return FAMILY_CATEGORIES; // Default (Familia)
}

export const HOUSEHOLD_COLORS = {
  pehuajo: "#6366f1",
  laplata: "#10b981",
  compartido: "#f59e0b",
};

export const EXPENSE_TYPE_LABELS = {
  fixed: "Fijo",
  variable: "Variable",
  extraordinary: "Extraordinario",
};

export const EXPENSE_TYPE_COLORS = {
  fixed: "#6366f1",
  variable: "#10b981",
  extraordinary: "#f97316",
};

export const MONTHS_ES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
