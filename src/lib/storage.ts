import {
  defaultCategoryDefinitions,
  type CategoryDefinition,
  type Expense,
  type ExpenseInput,
  type RecurringExpense,
  type RecurringExpenseInput,
} from "@/lib/types";
import { currentMonthKey } from "@/lib/date";
import { roundAmount } from "@/lib/currency";

const storageKey = "pocket-yen-expenses";
const categoriesStorageKey = "pocket-yen-categories";
const recurringStorageKey = "pocket-yen-recurring-expenses";

function safeParseExpenses(value: string | null): Expense[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is Expense => {
      return (
        typeof item?.id === "string" &&
        typeof item?.date === "string" &&
        typeof item?.amount === "number" &&
        typeof item?.category === "string" &&
        typeof item?.memo === "string"
      );
    });
  } catch {
    return [];
  }
}

export function loadExpenses() {
  if (typeof window === "undefined") return [];
  return safeParseExpenses(window.localStorage.getItem(storageKey));
}

export function saveExpenses(expenses: Expense[]) {
  window.localStorage.setItem(storageKey, JSON.stringify(expenses));
}

function safeParseCategories(value: string | null): CategoryDefinition[] {
  if (!value) return defaultCategoryDefinitions;
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return defaultCategoryDefinitions;
    const categories = parsed.filter((item): item is CategoryDefinition => {
      return (
        typeof item?.id === "string" &&
        typeof item?.name === "string" &&
        typeof item?.icon === "string" &&
        typeof item?.color === "string"
      );
    });
    return categories.length ? categories : defaultCategoryDefinitions;
  } catch {
    return defaultCategoryDefinitions;
  }
}

export function loadCategories() {
  if (typeof window === "undefined") return defaultCategoryDefinitions;
  return safeParseCategories(window.localStorage.getItem(categoriesStorageKey));
}

export function saveCategories(categories: CategoryDefinition[]) {
  window.localStorage.setItem(categoriesStorageKey, JSON.stringify(categories));
}

export function defaultRecurringExpenses(): RecurringExpense[] {
  const month = currentMonthKey();
  const now = new Date().toISOString();
  return [
    {
      id: "default-rent",
      name: "Rent",
      amount: 60000,
      category: "Rent",
      memo: "Monthly rent",
      frequency: "monthly",
      dayOfMonth: 1,
      startMonth: month,
      active: true,
      generatedMonths: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "default-phone",
      name: "Phone bill",
      amount: 3000,
      category: "Utilities",
      memo: "Mobile phone plan",
      frequency: "monthly",
      dayOfMonth: 10,
      startMonth: month,
      active: true,
      generatedMonths: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "default-health-insurance",
      name: "Health insurance",
      amount: 2500,
      category: "Medical",
      memo: "National health insurance",
      frequency: "monthly",
      dayOfMonth: 20,
      startMonth: month,
      active: true,
      generatedMonths: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "default-subscriptions",
      name: "Subscriptions",
      amount: 1200,
      category: "Other",
      memo: "Monthly subscriptions",
      frequency: "monthly",
      dayOfMonth: 25,
      startMonth: month,
      active: true,
      generatedMonths: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function safeParseRecurring(value: string | null): RecurringExpense[] {
  if (!value) return defaultRecurringExpenses();
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is RecurringExpense => {
      return (
        typeof item?.id === "string" &&
        typeof item?.name === "string" &&
        typeof item?.amount === "number" &&
        typeof item?.category === "string" &&
        item?.frequency === "monthly" &&
        typeof item?.dayOfMonth === "number" &&
        typeof item?.startMonth === "string" &&
        typeof item?.active === "boolean" &&
        Array.isArray(item?.generatedMonths)
      );
    });
  } catch {
    return [];
  }
}

export function loadRecurringExpenses() {
  if (typeof window === "undefined") return [];
  return safeParseRecurring(window.localStorage.getItem(recurringStorageKey));
}

export function saveRecurringExpenses(expenses: RecurringExpense[]) {
  window.localStorage.setItem(recurringStorageKey, JSON.stringify(expenses));
}

export function createExpense(input: ExpenseInput): Expense {
  const now = new Date().toISOString();
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto;

  return {
    ...input,
    id: random
      ? crypto.randomUUID()
      : `${now}-${Math.random().toString(16).slice(2)}`,
    amount: roundAmount(Number(input.amount), input.currency ?? "JPY"),
    currency: input.currency ?? "JPY",
    memo: input.memo.trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createExpenses(inputs: ExpenseInput[]): Expense[] {
  return inputs.map((input) => createExpense(input));
}

export function updateExpense(existing: Expense, input: ExpenseInput): Expense {
  return {
    ...existing,
    ...input,
    amount: roundAmount(
      Number(input.amount),
      input.currency ?? existing.currency ?? "JPY",
    ),
    currency: input.currency ?? existing.currency ?? "JPY",
    memo: input.memo.trim(),
    updatedAt: new Date().toISOString(),
  };
}

export function createCategory(
  input: Omit<CategoryDefinition, "id" | "createdAt" | "updatedAt">,
) {
  const now = new Date().toISOString();
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto;

  return {
    ...input,
    id: random
      ? crypto.randomUUID()
      : `${now}-${Math.random().toString(16).slice(2)}`,
    name: input.name.trim(),
    createdAt: now,
    updatedAt: now,
  };
}

export function updateCategory(
  existing: CategoryDefinition,
  input: Pick<CategoryDefinition, "name" | "icon" | "color">,
) {
  return {
    ...existing,
    ...input,
    name: input.name.trim(),
    updatedAt: new Date().toISOString(),
  };
}

export function createRecurringExpense(
  input: RecurringExpenseInput,
): RecurringExpense {
  const now = new Date().toISOString();
  const random = typeof crypto !== "undefined" && "randomUUID" in crypto;

  return {
    ...input,
    id: random
      ? crypto.randomUUID()
      : `${now}-${Math.random().toString(16).slice(2)}`,
    amount: roundAmount(Number(input.amount), input.currency ?? "JPY"),
    currency: input.currency ?? "JPY",
    dayOfMonth: Math.max(1, Math.min(31, Math.round(Number(input.dayOfMonth)))),
    frequency: "monthly",
    generatedMonths: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function updateRecurringExpense(
  existing: RecurringExpense,
  input: RecurringExpenseInput,
): RecurringExpense {
  return {
    ...existing,
    ...input,
    amount: roundAmount(
      Number(input.amount),
      input.currency ?? existing.currency ?? "JPY",
    ),
    currency: input.currency ?? existing.currency ?? "JPY",
    dayOfMonth: Math.max(1, Math.min(31, Math.round(Number(input.dayOfMonth)))),
    updatedAt: new Date().toISOString(),
  };
}
