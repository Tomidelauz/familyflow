import { supabase } from "./supabase";
import type {
  Expense,
  FixedExpense,
  FamilyMember,
  MonthlyBudget,
  MonthSnapshot,
  AppSettings,
} from "@/types";

// ─── Tipos de base de datos ────────────────────────────────────────────────

export interface UserData {
  members: FamilyMember[];
  expenses: Expense[];
  fixedExpenses: FixedExpense[];
  budgets: MonthlyBudget[];
  history: MonthSnapshot[];
  settings: AppSettings;
}

// ─── Cargar todos los datos del usuario ────────────────────────────────────

export async function loadUserData(userId: string): Promise<Partial<UserData>> {
  const [
    membersRes,
    expensesRes,
    fixedExpensesRes,
    budgetsRes,
    historyRes,
    settingsRes,
  ] = await Promise.all([
    supabase.from("members_data").select("data").eq("user_id", userId).maybeSingle(),
    supabase.from("expenses").select("*").eq("user_id", userId),
    supabase.from("fixed_expenses").select("*").eq("user_id", userId),
    supabase.from("budgets").select("*").eq("user_id", userId),
    supabase.from("month_history").select("*").eq("user_id", userId),
    supabase
      .from("user_settings")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  const result: Partial<UserData> = {};

  if (membersRes.data?.data) {
    result.members = membersRes.data.data as FamilyMember[];
  }

  if (expensesRes.data) {
    result.expenses = expensesRes.data.map((row) => ({
      id: row.id,
      amount: row.amount,
      categoryId: row.category_id,
      description: row.description,
      date: row.date,
      household: row.household,
      memberId: row.member_id,
      type: row.type,
      paid: row.paid,
      notes: row.notes,
    })) as Expense[];
  }

  if (fixedExpensesRes.data) {
    result.fixedExpenses = fixedExpensesRes.data.map((row) => ({
      id: row.id,
      name: row.name,
      amount: row.amount,
      categoryId: row.category_id,
      household: row.household,
      memberId: row.member_id,
      dueDay: row.due_day,
      active: row.active,
      notes: row.notes,
    })) as FixedExpense[];
  }

  if (budgetsRes.data) {
    result.budgets = budgetsRes.data.map((row) => ({
      monthKey: row.month_key,
      total: row.total,
      byCategory: row.by_category || {},
      byHousehold: row.by_household || {},
    })) as MonthlyBudget[];
  }

  if (historyRes.data) {
    result.history = historyRes.data.map((row) => row.data) as MonthSnapshot[];
  }

  if (settingsRes.data) {
    result.settings = {
      currency: settingsRes.data.currency,
      currencyLocale: settingsRes.data.currency_locale,
      theme: settingsRes.data.theme,
      familyName: settingsRes.data.family_name,
      accountType: settingsRes.data.account_type ?? null,
      locations: settingsRes.data.locations ?? [],
    } as AppSettings;
  }

  return result;
}

// ─── Members ────────────────────────────────────────────────────────────────

export async function saveMembers(
  userId: string,
  members: FamilyMember[]
): Promise<void> {
  await supabase.from("members_data").upsert(
    { user_id: userId, data: members, updated_at: new Date().toISOString() },
    { onConflict: "user_id" }
  );
}

// ─── Expenses ───────────────────────────────────────────────────────────────

export async function addExpenseDB(
  userId: string,
  expense: Expense
): Promise<void> {
  await supabase.from("expenses").insert({
    id: expense.id,
    user_id: userId,
    amount: expense.amount,
    category_id: expense.categoryId,
    description: expense.description,
    date: expense.date,
    household: expense.household,
    member_id: expense.memberId,
    type: expense.type,
    paid: expense.paid,
    notes: expense.notes,
  });
}

export async function updateExpenseDB(
  userId: string,
  id: string,
  updates: Partial<Expense>
): Promise<void> {
  const dbUpdates: Record<string, unknown> = {};
  if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
  if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId;
  if (updates.description !== undefined) dbUpdates.description = updates.description;
  if (updates.date !== undefined) dbUpdates.date = updates.date;
  if (updates.household !== undefined) dbUpdates.household = updates.household;
  if (updates.memberId !== undefined) dbUpdates.member_id = updates.memberId;
  if (updates.type !== undefined) dbUpdates.type = updates.type;
  if (updates.paid !== undefined) dbUpdates.paid = updates.paid;
  if (updates.notes !== undefined) dbUpdates.notes = updates.notes;

  await supabase.from("expenses").update(dbUpdates).eq("id", id).eq("user_id", userId);
}

export async function deleteExpenseDB(
  userId: string,
  id: string
): Promise<void> {
  await supabase.from("expenses").delete().eq("id", id).eq("user_id", userId);
}

// ─── Fixed Expenses ─────────────────────────────────────────────────────────

export async function addFixedExpenseDB(
  userId: string,
  fe: FixedExpense
): Promise<void> {
  await supabase.from("fixed_expenses").insert({
    id: fe.id,
    user_id: userId,
    name: fe.name,
    amount: fe.amount,
    category_id: fe.categoryId,
    household: fe.household,
    member_id: fe.memberId,
    due_day: fe.dueDay,
    active: fe.active,
    notes: fe.notes,
  });
}

export async function updateFixedExpenseDB(
  userId: string,
  id: string,
  updates: Partial<FixedExpense>
): Promise<void> {
  const dbUpdates: Record<string, unknown> = {};
  if (updates.name !== undefined) dbUpdates.name = updates.name;
  if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
  if (updates.categoryId !== undefined) dbUpdates.category_id = updates.categoryId;
  if (updates.household !== undefined) dbUpdates.household = updates.household;
  if (updates.memberId !== undefined) dbUpdates.member_id = updates.memberId;
  if (updates.dueDay !== undefined) dbUpdates.due_day = updates.dueDay;
  if (updates.active !== undefined) dbUpdates.active = updates.active;
  if (updates.notes !== undefined) dbUpdates.notes = updates.notes;

  await supabase.from("fixed_expenses").update(dbUpdates).eq("id", id).eq("user_id", userId);
}

export async function deleteFixedExpenseDB(
  userId: string,
  id: string
): Promise<void> {
  await supabase.from("fixed_expenses").delete().eq("id", id).eq("user_id", userId);
}

// ─── Budgets ────────────────────────────────────────────────────────────────

export async function saveBudgetDB(
  userId: string,
  budget: MonthlyBudget
): Promise<void> {
  await supabase.from("budgets").upsert(
    {
      user_id: userId,
      month_key: budget.monthKey,
      total: budget.total,
      by_category: budget.byCategory,
      by_household: budget.byHousehold,
    },
    { onConflict: "user_id,month_key" }
  );
}

// ─── Settings ───────────────────────────────────────────────────────────────

export async function saveSettingsDB(
  userId: string,
  settings: AppSettings
): Promise<void> {
  await supabase.from("user_settings").upsert(
    {
      user_id: userId,
      currency: settings.currency,
      currency_locale: settings.currencyLocale,
      theme: settings.theme,
      family_name: settings.familyName,
      account_type: settings.accountType,
      locations: settings.locations,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" }
  );
}

// ─── Month History ───────────────────────────────────────────────────────────

export async function saveMonthHistoryDB(
  userId: string,
  snapshot: MonthSnapshot
): Promise<void> {
  await supabase.from("month_history").upsert(
    {
      user_id: userId,
      month_key: snapshot.monthKey,
      data: snapshot,
      closed_at: snapshot.closedAt,
    },
    { onConflict: "user_id,month_key" }
  );
}
