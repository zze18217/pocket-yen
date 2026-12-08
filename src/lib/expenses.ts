import { daysElapsedInMonth, monthKey } from "@/lib/date";
import type { CategoryDefinition, DashboardStats, Expense } from "@/lib/types";
import { translate, type Language } from "@/lib/i18n";

export function sortExpenses(expenses: Expense[]) {
  return [...expenses].sort((a, b) => {
    if (a.date === b.date) return b.createdAt.localeCompare(a.createdAt);
    return b.date.localeCompare(a.date);
  });
}

export function filterByMonth(expenses: Expense[], month: string) {
  return expenses.filter((expense) => monthKey(expense.date) === month);
}

export function availableMonths(expenses: Expense[]) {
  return Array.from(
    new Set(expenses.map((expense) => monthKey(expense.date))),
  ).sort((a, b) => b.localeCompare(a));
}

export function calculateStats(
  expenses: Expense[],
  month: string,
  categories: CategoryDefinition[],
): DashboardStats {
  const monthlyExpenses = filterByMonth(expenses, month);
  const categoryTotals = categories.reduce(
    (totals, category) => ({ ...totals, [category.name]: 0 }),
    {} as Record<string, number>,
  );
  const dayTotals = new Map<string, number>();
  const rentCategories = new Set(
    categories
      .filter((category) => category.group === "rent")
      .map((category) => category.name),
  );
  const carCategories = new Set(
    categories
      .filter((category) => category.group === "car")
      .map((category) => category.name),
  );

  for (const expense of monthlyExpenses) {
    categoryTotals[expense.category] =
      (categoryTotals[expense.category] ?? 0) + expense.amount;
    dayTotals.set(
      expense.date,
      (dayTotals.get(expense.date) ?? 0) + expense.amount,
    );
  }

  const monthlyTotal = monthlyExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0,
  );
  const totalExcludingRent = monthlyExpenses
    .filter((expense) => !rentCategories.has(expense.category))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const carRelatedTotal = Array.from(carCategories).reduce(
    (sum, category) => sum + (categoryTotals[category] ?? 0),
    0,
  );
  const biggestExpenseDay = Array.from(dayTotals.entries()).sort(
    (a, b) => b[1] - a[1],
  )[0];

  return {
    monthlyTotal,
    dailyAverage: monthlyTotal / Math.max(daysElapsedInMonth(month), 1),
    totalExcludingRent,
    categoryTotals,
    carRelatedTotal,
    biggestExpenseDay: biggestExpenseDay
      ? {
          date: biggestExpenseDay[0],
          total: biggestExpenseDay[1],
        }
      : null,
  };
}

export function exportExpensesToCSV(
  expenses: Expense[],
  language: Language = "ja",
) {
  const headers = [
    "日期",
    "金额",
    "币种",
    "分类",
    "备注",
    "支付方式",
    "创建时间",
  ].map((key) => translate(key, language));
  const rows = expenses.map((expense) => [
    expense.date,
    expense.amount.toString(),
    expense.currency ?? "JPY",
    translate(expense.category, language),
    expense.memo,
    translate(expense.paymentMethod ?? "", language),
    expense.createdAt,
  ]);

  return [headers, ...rows]
    .map((row) =>
      row
        .map((cell) => {
          const raw = String(cell);
          const value = (/^[=+@\-\t\r]/.test(raw) ? "'" + raw : raw).replace(
            /"/g,
            '""',
          );
          return `"${value}"`;
        })
        .join(","),
    )
    .join("\n");
}

export function downloadCSV(
  expenses: Expense[],
  filename: string,
  language: Language = "ja",
) {
  const csv = exportExpensesToCSV(expenses, language);
  const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
