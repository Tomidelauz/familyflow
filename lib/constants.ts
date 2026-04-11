import type { Category, FamilyMember } from "@/types";

export const CATEGORIES: Category[] = [
  { id: "vivienda", name: "Vivienda", icon: "🏠", color: "#6366f1" },
  { id: "servicios", name: "Servicios", icon: "⚡", color: "#f59e0b" },
  { id: "supermercado", name: "Supermercado", icon: "🛒", color: "#10b981" },
  { id: "salud", name: "Salud", icon: "🏥", color: "#ef4444" },
  { id: "educacion", name: "Educación", icon: "🎓", color: "#8b5cf6" },
  { id: "transporte", name: "Transporte", icon: "🚗", color: "#3b82f6" },
  { id: "telefonia", name: "Telefonía", icon: "📱", color: "#06b6d4" },
  { id: "salidas", name: "Salidas", icon: "🍽️", color: "#f97316" },
  { id: "ropa", name: "Ropa", icon: "👕", color: "#ec4899" },
  { id: "entretenimiento", name: "Entretenimiento", icon: "🎭", color: "#a855f7" },
  { id: "mantenimiento", name: "Mantenimiento", icon: "🔧", color: "#78716c" },
  { id: "cuotas", name: "Cuotas / Créditos", icon: "💳", color: "#dc2626" },
  { id: "farmacia", name: "Farmacia", icon: "💊", color: "#14b8a6" },
  { id: "mascotas", name: "Mascotas", icon: "🐾", color: "#84cc16" },
  { id: "otros", name: "Otros", icon: "📦", color: "#64748b" },
];

export const DEFAULT_MEMBERS: FamilyMember[] = [
  {
    id: "papa",
    name: "Papá",
    role: "Policía · Docente Informática",
    avatar: "👮",
    color: "#6366f1",
    incomes: [],
  },
  {
    id: "mama",
    name: "Mamá",
    role: "Docente · Preceptora",
    avatar: "👩‍🏫",
    color: "#ec4899",
    incomes: [],
  },
  {
    id: "hermano",
    name: "Hermano",
    role: "Estudiante (18) · La Plata",
    avatar: "🎒",
    color: "#10b981",
    incomes: [],
  },
  {
    id: "yo",
    name: "Yo",
    role: "Estudiante (20) · La Plata",
    avatar: "📚",
    color: "#f59e0b",
    incomes: [],
  },
  {
    id: "familia",
    name: "Familia",
    role: "Gasto compartido",
    avatar: "👨‍👩‍👦‍👦",
    color: "#8b5cf6",
    incomes: [],
  },
];

export const HOUSEHOLD_LABELS = {
  pehuajo: "Pehuajó 🏡",
  laplata: "La Plata 🏢",
  compartido: "Compartido 🤝",
};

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
