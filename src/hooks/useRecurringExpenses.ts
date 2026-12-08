"use client";

import { useEffect, useMemo, useState } from "react";
import {
  createRecurringExpense,
  loadRecurringExpenses,
  saveRecurringExpenses,
  updateRecurringExpense
} from "@/lib/storage";
import { currentMonthKey } from "@/lib/date";
import type { ExpenseInput, RecurringExpense, RecurringExpenseInput } from "@/lib/types";

export function useRecurringExpenses() {
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    queueMicrotask(() => {
      if (!isMounted) return;
      setRecurringExpenses(loadRecurringExpenses());
      setIsReady(true);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const activeRecurringExpenses = useMemo(
    () => recurringExpenses.filter((expense) => expense.active),
    [recurringExpenses]
  );

  function commitRecurring(updater: (current: RecurringExpense[]) => RecurringExpense[]) {
    setRecurringExpenses((current) => {
      const next = updater(current);
      saveRecurringExpenses(next);
      return next;
    });
  }

  function addRecurringExpense(input: RecurringExpenseInput) {
    commitRecurring((current) => [...current, createRecurringExpense(input)]);
  }

  function editRecurringExpense(id: string, input: RecurringExpenseInput) {
    commitRecurring((current) =>
      current.map((expense) =>
        expense.id === id ? updateRecurringExpense(expense, input) : expense
      )
    );
  }

  function deleteRecurringExpense(id: string) {
    commitRecurring((current) => current.filter((expense) => expense.id !== id));
  }

  function toggleRecurringExpense(id: string) {
    commitRecurring((current) =>
      current.map((expense) =>
        expense.id === id
          ? { ...expense, active: !expense.active, updatedAt: new Date().toISOString() }
          : expense
      )
    );
  }

  function renameCategory(oldName: string, newName: string) {
    commitRecurring((current) =>
      current.map((expense) =>
        expense.category === oldName
          ? { ...expense, category: newName, updatedAt: new Date().toISOString() }
          : expense
      )
    );
  }

  function moveCategoryRecords(fromCategory: string, toCategory: string) {
    renameCategory(fromCategory, toCategory);
  }

  function generateForMonth(month = currentMonthKey()) {
    const generatedInputs: ExpenseInput[] = [];
    commitRecurring((current) =>
      current.map((recurring) => {
        const shouldGenerate =
          recurring.active &&
          recurring.startMonth <= month &&
          !recurring.generatedMonths.includes(month);

        if (!shouldGenerate) return recurring;

        generatedInputs.push({
          date: dateForRecurring(month, recurring.dayOfMonth),
          amount: recurring.amount,
          category: recurring.category,
          memo: recurring.memo ? `${recurring.name} - ${recurring.memo}` : recurring.name,
          paymentMethod: ""
        });

        return {
          ...recurring,
          generatedMonths: [...recurring.generatedMonths, month],
          updatedAt: new Date().toISOString()
        };
      })
    );
    return generatedInputs;
  }

  return {
    recurringExpenses,
    activeRecurringExpenses,
    isReady,
    addRecurringExpense,
    editRecurringExpense,
    deleteRecurringExpense,
    toggleRecurringExpense,
    renameCategory,
    moveCategoryRecords,
    generateForMonth
  };
}

function dateForRecurring(month: string, dayOfMonth: number) {
  const [year, monthIndex] = month.split("-").map(Number);
  const lastDay = new Date(year, monthIndex, 0).getDate();
  const day = Math.min(Math.max(dayOfMonth, 1), lastDay);
  return `${month}-${String(day).padStart(2, "0")}`;
}
