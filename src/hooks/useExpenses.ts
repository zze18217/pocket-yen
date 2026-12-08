"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createExpense,
  createExpenses,
  loadExpenses,
  saveExpenses,
  updateExpense
} from "@/lib/storage";
import { sortExpenses } from "@/lib/expenses";
import type { Expense, ExpenseInput } from "@/lib/types";

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    queueMicrotask(() => {
      if (!isMounted) return;
      setExpenses(loadExpenses());
      setIsReady(true);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const sortedExpenses = useMemo(() => sortExpenses(expenses), [expenses]);

  function commitExpenses(updater: (current: Expense[]) => Expense[]) {
    setExpenses((current) => {
      const next = updater(current);
      saveExpenses(next);
      return next;
    });
  }

  function addExpense(input: ExpenseInput) {
    commitExpenses((current) => [createExpense(input), ...current]);
  }

  function addExpenses(inputs: ExpenseInput[]) {
    commitExpenses((current) => [...createExpenses(inputs), ...current]);
  }

  function editExpense(id: string, input: ExpenseInput) {
    commitExpenses((current) =>
      current.map((expense) => (expense.id === id ? updateExpense(expense, input) : expense))
    );
  }

  function deleteExpense(id: string) {
    commitExpenses((current) => current.filter((expense) => expense.id !== id));
  }

  function renameCategory(oldName: string, newName: string) {
    commitExpenses((current) =>
      current.map((expense) =>
        expense.category === oldName
          ? {
              ...expense,
              category: newName,
              updatedAt: new Date().toISOString()
            }
          : expense
      )
    );
  }

  function moveCategoryRecords(fromCategory: string, toCategory: string) {
    commitExpenses((current) =>
      current.map((expense) =>
        expense.category === fromCategory
          ? {
              ...expense,
              category: toCategory,
              updatedAt: new Date().toISOString()
            }
          : expense
      )
    );
  }

  return {
    expenses: sortedExpenses,
    isReady,
    addExpense,
    addExpenses,
    editExpense,
    deleteExpense,
    renameCategory,
    moveCategoryRecords
  };
}
