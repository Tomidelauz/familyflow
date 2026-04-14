export type Household = string;

export type MemberId = string;

export type ExpenseType = "fixed" | "variable" | "extraordinary";

export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  color: string;
}

export interface Income {
  id: string;
  source: string;
  amount: number;
  memberId: MemberId;
}

export interface FamilyMember {
  id: MemberId;
  name: string;
  role: string;
  avatar: string;
  color: string;
  incomes: Income[];
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: CategoryId;
  description: string;
  date: string; // ISO string YYYY-MM-DD
  household: Household;
  memberId: MemberId;
  type: ExpenseType;
  notes?: string;
  paid: boolean;
}

export interface FixedExpense {
  id: string;
  name: string;
  amount: number;
  categoryId: CategoryId;
  household: Household;
  memberId: MemberId;
  dueDay: number; // 1-31
  active: boolean;
  notes?: string;
}

export interface MonthlyBudget {
  monthKey: string; // "YYYY-MM"
  total: number;
  byCategory: Partial<Record<CategoryId, number>>;
  byHousehold: Partial<Record<Household, number>>;
}

export interface MonthSnapshot {
  monthKey: string;
  expenses: Expense[];
  budgets: MonthlyBudget;
  totalIncome: number;
  closedAt: string;
}

export interface Location {
  id: string;
  name: string;
  icon?: string;
}

export interface AppSettings {
  currency: string;
  currencyLocale: string;
  theme: "dark" | "light" | "system";
  familyName: string;
  accountType: "familia" | "empresa" | "personal" | null;
  locations: Location[];
}

export interface FamilyStore {
  // Members
  members: FamilyMember[];
  // Expenses
  expenses: Expense[];
  // Fixed expenses (recurring)
  fixedExpenses: FixedExpense[];
  // Budgets per month
  budgets: MonthlyBudget[];
  // History
  history: MonthSnapshot[];
  // Settings
  settings: AppSettings;
  // Active month
  activeMonth: string; // "YYYY-MM"
}
