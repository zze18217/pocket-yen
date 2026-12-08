"use client";
import { useLocalData } from "@/hooks/useLocalData";
import { createExpense, updateExpense } from "@/lib/storage";
import { sortExpenses } from "@/lib/expenses";
import type { Expense, ExpenseInput } from "@/lib/types";

const empty: Expense[] = [];
export function useExpenses() {
  const { value, set, isReady } = useLocalData("pocket-yen-expenses", empty);
  return {
    expenses: sortExpenses(value),
    isReady,
    addExpense: (input: ExpenseInput) =>
      set((current) => [createExpense(input), ...current]),
    editExpense: (id: string, input: ExpenseInput) =>
      set((current) =>
        current.map((item) =>
          item.id === id ? updateExpense(item, input) : item,
        ),
      ),
    deleteExpense: (id: string) =>
      set((current) => current.filter((item) => item.id !== id)),
    renameCategory: (from: string, to: string) =>
      set((current) =>
        current.map((item) =>
          item.category === from ? { ...item, category: to } : item,
        ),
      ),
    moveCategoryRecords: (from: string, to: string) =>
      set((current) =>
        current.map((item) =>
          item.category === from ? { ...item, category: to } : item,
        ),
      ),
  };
}
