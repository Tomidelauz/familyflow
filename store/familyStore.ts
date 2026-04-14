"use client";

import { create } from "zustand";
import type {
  Expense,
  FixedExpense,
  FamilyMember,
  MonthlyBudget,
  MonthSnapshot,
  AppSettings,
  CategoryId,
  Household,
  MemberId,
} from "@/types";
import { getCurrentMonthKey, generateId } from "@/lib/utils";
import {
  addExpenseDB,
  updateExpenseDB,
  deleteExpenseDB,
  addFixedExpenseDB,
  updateFixedExpenseDB,
  deleteFixedExpenseDB,
  saveBudgetDB,
  saveSettingsDB,
  saveMonthHistoryDB,
  saveMembers,
} from "@/lib/db";
import type { UserData } from "@/lib/db";

interface FamilyState {
  members: FamilyMember[];
  expenses: Expense[];
  fixedExpenses: FixedExpense[];
  budgets: MonthlyBudget[];
  history: MonthSnapshot[];
  settings: AppSettings;
  activeMonth: string;
  sidebarCollapsed: boolean;
  // ID del usuario logueado (para sync con DB)
  currentUserId: string | null;
}

interface FamilyActions {
  // Auth sync
  loadFromDB: (data: Partial<UserData>) => void;
  clearStore: () => void;
  setCurrentUserId: (id: string | null) => void;

  // Members
  addMember: (member: Omit<FamilyMember, "id">) => void;
  updateMember: (member: FamilyMember) => void;
  deleteMember: (id: string) => void;
  addIncome: (memberId: MemberId, source: string, amount: number) => void;
  removeIncome: (memberId: MemberId, incomeId: string) => void;
  updateIncome: (memberId: MemberId, incomeId: string, source: string, amount: number) => void;

  // Expenses
  addExpense: (expense: Omit<Expense, "id">) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  toggleExpensePaid: (id: string) => void;

  // Fixed Expenses
  addFixedExpense: (fe: Omit<FixedExpense, "id">) => void;
  updateFixedExpense: (id: string, updates: Partial<FixedExpense>) => void;
  deleteFixedExpense: (id: string) => void;
  importFixedToMonth: (monthKey: string) => void;

  // Budgets
  setBudget: (monthKey: string, total: number, byCategory?: Partial<Record<CategoryId, number>>, byHousehold?: Partial<Record<Household, number>>) => void;

  // Navigation
  setActiveMonth: (monthKey: string) => void;
  setSidebarCollapsed: (v: boolean) => void;

  // Settings
  updateSettings: (updates: Partial<AppSettings>) => void;

  // History
  closeMonth: (monthKey: string) => void;

  // Data management
  exportData: () => string;
  importData: (json: string) => void;
  resetAll: () => void;
}

type FamilyStore = FamilyState & FamilyActions;

const defaultState: FamilyState = {
  members: [],
  expenses: [],
  fixedExpenses: [],
  budgets: [],
  history: [],
  settings: {
    currency: "ARS",
    currencyLocale: "es-AR",
    theme: "dark",
    familyName: "Mi Espacio",
    accountType: null,
    locations: [],
  },
  activeMonth: getCurrentMonthKey(),
  sidebarCollapsed: false,
  currentUserId: null,
};

export const useFamilyStore = create<FamilyStore>()((set, get) => ({
  ...defaultState,

  // ── Auth sync ─────────────────────────────────────────────────────────────

  loadFromDB: (data) =>
    set((s) => ({
      members: data.members ?? s.members,
      expenses: data.expenses ?? s.expenses,
      fixedExpenses: data.fixedExpenses ?? s.fixedExpenses,
      budgets: data.budgets ?? s.budgets,
      history: data.history ?? s.history,
      settings: data.settings ?? s.settings,
    })),

  clearStore: () => set(defaultState),

  setCurrentUserId: (id) => set({ currentUserId: id }),

  // ── Members ───────────────────────────────────────────────────────────────

  addMember: (member) => {
    const newMember = { ...member, id: generateId() };
    set((s) => ({ members: [...s.members, newMember] }));
    const { currentUserId, members } = get();
    if (currentUserId) {
      saveMembers(currentUserId, members);
    }
  },

  updateMember: (member) => {
    set((s) => ({
      members: s.members.map((m) => (m.id === member.id ? member : m)),
    }));
    const { currentUserId, members } = get();
    if (currentUserId) {
      saveMembers(currentUserId, members);
    }
  },

  deleteMember: (id) => {
    set((s) => ({
      members: s.members.filter((m) => m.id !== id),
    }));
    const { currentUserId, members } = get();
    if (currentUserId) {
      saveMembers(currentUserId, members);
    }
  },

  addIncome: (memberId, source, amount) => {
    set((s) => ({
      members: s.members.map((m) =>
        m.id === memberId
          ? { ...m, incomes: [...m.incomes, { id: generateId(), source, amount, memberId }] }
          : m
      ),
    }));
    const { currentUserId, members } = get();
    if (currentUserId) saveMembers(currentUserId, members);
  },

  removeIncome: (memberId, incomeId) => {
    set((s) => ({
      members: s.members.map((m) =>
        m.id === memberId
          ? { ...m, incomes: m.incomes.filter((i) => i.id !== incomeId) }
          : m
      ),
    }));
    const { currentUserId, members } = get();
    if (currentUserId) saveMembers(currentUserId, members);
  },

  updateIncome: (memberId, incomeId, source, amount) => {
    set((s) => ({
      members: s.members.map((m) =>
        m.id === memberId
          ? {
              ...m,
              incomes: m.incomes.map((i) =>
                i.id === incomeId ? { ...i, source, amount } : i
              ),
            }
          : m
      ),
    }));
    const { currentUserId, members } = get();
    if (currentUserId) saveMembers(currentUserId, members);
  },

  // ── Expenses ──────────────────────────────────────────────────────────────

  addExpense: (expense) => {
    const newExpense = { ...expense, id: generateId() };
    set((s) => ({ expenses: [newExpense, ...s.expenses] }));
    const { currentUserId } = get();
    if (currentUserId) addExpenseDB(currentUserId, newExpense);
  },

  updateExpense: (id, updates) => {
    set((s) => ({
      expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...updates } : e)),
    }));
    const { currentUserId } = get();
    if (currentUserId) updateExpenseDB(currentUserId, id, updates);
  },

  deleteExpense: (id) => {
    set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) }));
    const { currentUserId } = get();
    if (currentUserId) deleteExpenseDB(currentUserId, id);
  },

  toggleExpensePaid: (id) => {
    const expense = get().expenses.find((e) => e.id === id);
    if (!expense) return;
    const newPaid = !expense.paid;
    set((s) => ({
      expenses: s.expenses.map((e) => (e.id === id ? { ...e, paid: newPaid } : e)),
    }));
    const { currentUserId } = get();
    if (currentUserId) updateExpenseDB(currentUserId, id, { paid: newPaid });
  },

  // ── Fixed Expenses ────────────────────────────────────────────────────────

  addFixedExpense: (fe) => {
    const newFE = { ...fe, id: generateId() };
    set((s) => ({ fixedExpenses: [newFE, ...s.fixedExpenses] }));
    const { currentUserId } = get();
    if (currentUserId) addFixedExpenseDB(currentUserId, newFE);
  },

  updateFixedExpense: (id, updates) => {
    set((s) => ({
      fixedExpenses: s.fixedExpenses.map((fe) =>
        fe.id === id ? { ...fe, ...updates } : fe
      ),
    }));
    const { currentUserId } = get();
    if (currentUserId) updateFixedExpenseDB(currentUserId, id, updates);
  },

  deleteFixedExpense: (id) => {
    set((s) => ({
      fixedExpenses: s.fixedExpenses.filter((fe) => fe.id !== id),
    }));
    const { currentUserId } = get();
    if (currentUserId) deleteFixedExpenseDB(currentUserId, id);
  },

  importFixedToMonth: (monthKey) => {
    const { fixedExpenses, currentUserId } = get();
    const year = parseInt(monthKey.split("-")[0]);
    const month = parseInt(monthKey.split("-")[1]);

    const newExpenses: Expense[] = fixedExpenses
      .filter((fe) => fe.active)
      .map((fe) => ({
        id: generateId(),
        amount: fe.amount,
        categoryId: fe.categoryId,
        description: fe.name,
        date: `${year}-${String(month).padStart(2, "0")}-${String(fe.dueDay).padStart(2, "0")}`,
        household: fe.household,
        memberId: fe.memberId,
        type: "fixed" as const,
        paid: false,
        notes: fe.notes,
      }));

    set((s) => ({ expenses: [...newExpenses, ...s.expenses] }));

    if (currentUserId) {
      newExpenses.forEach((e) => addExpenseDB(currentUserId, e));
    }
  },

  // ── Budgets ───────────────────────────────────────────────────────────────

  setBudget: (monthKey, total, byCategory = {}, byHousehold = {}) => {
    set((s) => {
      const existing = s.budgets.find((b) => b.monthKey === monthKey);
      if (existing) {
        return {
          budgets: s.budgets.map((b) =>
            b.monthKey === monthKey ? { ...b, total, byCategory, byHousehold } : b
          ),
        };
      }
      return {
        budgets: [...s.budgets, { monthKey, total, byCategory, byHousehold }],
      };
    });
    const { currentUserId } = get();
    if (currentUserId) saveBudgetDB(currentUserId, { monthKey, total, byCategory, byHousehold });
  },

  setActiveMonth: (monthKey) => set({ activeMonth: monthKey }),

  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

  updateSettings: (updates) => {
    set((s) => ({ settings: { ...s.settings, ...updates } }));
    const { currentUserId, settings } = get();
    if (currentUserId) saveSettingsDB(currentUserId, { ...settings, ...updates });
  },

  // ── History ───────────────────────────────────────────────────────────────

  closeMonth: (monthKey) => {
    const { expenses, budgets, members, currentUserId } = get();
    const monthExpenses = expenses.filter((e) => e.date.startsWith(monthKey));
    const budget = budgets.find((b) => b.monthKey === monthKey) ?? {
      monthKey,
      total: 0,
      byCategory: {},
      byHousehold: {},
    };
    const totalIncome = members.reduce(
      (sum, m) => sum + m.incomes.reduce((s2, i) => s2 + i.amount, 0),
      0
    );

    const snapshot: MonthSnapshot = {
      monthKey,
      expenses: monthExpenses,
      budgets: budget,
      totalIncome,
      closedAt: new Date().toISOString(),
    };

    set((s) => ({
      history: [snapshot, ...s.history],
      expenses: s.expenses.filter((e) => !e.date.startsWith(monthKey)),
    }));

    if (currentUserId) saveMonthHistoryDB(currentUserId, snapshot);
  },

  // ── Data management ───────────────────────────────────────────────────────

  exportData: () => {
    const { members, expenses, fixedExpenses, budgets, history, settings } = get();
    return JSON.stringify({ members, expenses, fixedExpenses, budgets, history, settings }, null, 2);
  },

  importData: (json) => {
    try {
      const data = JSON.parse(json);
      set((s) => ({ ...s, ...data }));
    } catch (e) {
      console.error("Error importing data:", e);
    }
  },

  resetAll: () => {
    set(defaultState);
    const { currentUserId } = get();
    if (currentUserId) {
      saveMembers(currentUserId, []);
      saveSettingsDB(currentUserId, defaultState.settings);
    }
  },
}));

// Selectors
export const selectExpensesByMonth = (expenses: Expense[], monthKey: string) =>
  expenses.filter((e) => e.date.startsWith(monthKey));

export const selectTotalByMonth = (expenses: Expense[], monthKey: string) =>
  selectExpensesByMonth(expenses, monthKey).reduce((sum, e) => sum + e.amount, 0);

export const selectTotalIncome = (members: FamilyMember[]) =>
  members.reduce((sum, m) => sum + m.incomes.reduce((s2, i) => s2 + i.amount, 0), 0);

export const selectExpensesByCategory = (expenses: Expense[], monthKey: string) => {
  const monthExpenses = selectExpensesByMonth(expenses, monthKey);
  const result: Record<string, number> = {};
  monthExpenses.forEach((e) => {
    result[e.categoryId] = (result[e.categoryId] ?? 0) + e.amount;
  });
  return result;
};

export const selectExpensesByHousehold = (expenses: Expense[], monthKey: string) => {
  const monthExpenses = selectExpensesByMonth(expenses, monthKey);
  const result: Record<string, number> = {};
  monthExpenses.forEach((e) => {
    result[e.household] = (result[e.household] ?? 0) + e.amount;
  });
  return result;
};

export const selectExpensesByMember = (expenses: Expense[], monthKey: string) => {
  const monthExpenses = selectExpensesByMonth(expenses, monthKey);
  const result: Record<string, number> = {};
  monthExpenses.forEach((e) => {
    result[e.memberId] = (result[e.memberId] ?? 0) + e.amount;
  });
  return result;
};
