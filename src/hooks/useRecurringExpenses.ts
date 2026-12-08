"use client";
import { useEffect } from "react";
import {
  useLocalData,
  readLocalData,
  writeLocalData,
} from "@/hooks/useLocalData";
import {
  createExpense,
  createRecurringExpense,
  defaultRecurringExpenses,
  updateRecurringExpense,
} from "@/lib/storage";
import type {
  Expense,
  RecurringExpense,
  RecurringExpenseInput,
} from "@/lib/types";

const empty: RecurringExpense[] = [];
export function recurringDate(month: string, day: number) {
  const [year, m] = month.split("-").map(Number);
  return `${month}-${String(Math.min(day, new Date(year, m, 0).getDate())).padStart(2, "0")}`;
}

export function useRecurringExpenses() {
  const {
    value: recurringExpenses,
    set,
    isReady,
  } = useLocalData("pocket-yen-recurring-expenses", empty);
  useEffect(() => {
    if (window.localStorage.getItem("pocket-yen-recurring-expenses") === null) {
      writeLocalData(
        "pocket-yen-recurring-expenses",
        defaultRecurringExpenses(),
      );
    }
  }, []);
  const rename = (from: string, to: string) =>
    set((current) =>
      current.map((item) =>
        item.category === from ? { ...item, category: to } : item,
      ),
    );
  return {
    recurringExpenses,
    isReady,
    activeRecurringExpenses: recurringExpenses.filter((item) => item.active),
    addRecurringExpense: (input: RecurringExpenseInput) =>
      set((current) => [...current, createRecurringExpense(input)]),
    editRecurringExpense: (id: string, input: RecurringExpenseInput) =>
      set((current) =>
        current.map((item) =>
          item.id === id ? updateRecurringExpense(item, input) : item,
        ),
      ),
    deleteRecurringExpense: (id: string) =>
      set((current) => current.filter((item) => item.id !== id)),
    toggleRecurringExpense: (id: string) =>
      set((current) =>
        current.map((item) =>
          item.id === id ? { ...item, active: !item.active } : item,
        ),
      ),
    renameCategory: rename,
    moveCategoryRecords: rename,
    generateForMonth: (month: string) => {
      const current = readLocalData<RecurringExpense[]>(
        "pocket-yen-recurring-expenses",
        [],
      );
      const records = readLocalData<Expense[]>("pocket-yen-expenses", []);
      const additions: Expense[] = [];
      const next = current.map((item) => {
        if (
          !item.active ||
          item.startMonth > month ||
          item.generatedMonths.includes(month)
        )
          return item;
        const id = `recurring-${item.id}-${month}`;
        if (
          !records.some(
            (record) =>
              record.id === id ||
              (record.recurringId === item.id &&
                record.recurringMonth === month),
          )
        ) {
          additions.push({
            ...createExpense({
              date: recurringDate(month, item.dayOfMonth),
              amount: item.amount,
              currency: item.currency ?? "JPY",
              category: item.category,
              memo: [item.name, item.memo].filter(Boolean).join(" · "),
            }),
            id,
            recurringId: item.id,
            recurringMonth: month,
          });
        }
        return { ...item, generatedMonths: [...item.generatedMonths, month] };
      });
      writeLocalData("pocket-yen-expenses", [...additions, ...records]);
      writeLocalData("pocket-yen-recurring-expenses", next);
      return additions.length;
    },
  };
}
