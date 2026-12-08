"use client";
import { usePreferences } from "@/components/PreferencesProvider";
import { Download } from "lucide-react";
import { useMemo, useState } from "react";
import { ExpenseForm } from "@/components/ExpenseForm";
import { ExpenseList } from "@/components/ExpenseList";
import { MonthSelect } from "@/components/MonthSelect";
import { PageHeader } from "@/components/PageHeader";
import { Button, Card, Field, Select } from "@/components/ui";
import { useCategories } from "@/hooks/useCategories";
import { useExpenses } from "@/hooks/useExpenses";
import { getCategoryDisplay } from "@/lib/categories";
import { availableMonths, downloadCSV, filterByMonth } from "@/lib/expenses";
import { currentMonthKey } from "@/lib/date";
import type { Expense } from "@/lib/types";
type CategoryFilter = string | "All";
export default function RecordsPage() {
  const { t, language } = usePreferences();
  const { categories } = useCategories();
  const { expenses, editExpense, deleteExpense } = useExpenses();
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey());
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const months = useMemo(() => availableMonths(expenses), [expenses]);
  const monthlyExpenses = useMemo(
    () => filterByMonth(expenses, selectedMonth),
    [expenses, selectedMonth],
  );
  const filteredExpenses = useMemo(() => {
    if (selectedCategory === "All") return monthlyExpenses;
    return monthlyExpenses.filter(
      (expense) => expense.category === selectedCategory,
    );
  }, [monthlyExpenses, selectedCategory]);
  return (
    <>
      <PageHeader
        title={t("支出记录")}
        description={t(
          "查看所有记录，可按月份和分类筛选，也可以编辑或删除明细。",
        )}
      >
        <Button
          variant="secondary"
          onClick={() =>
            downloadCSV(expenses, "penny-pocket-all-records.csv", language)
          }
        >
          <Download size={16} aria-hidden="true" />
          {t("导出全部")}
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            downloadCSV(
              monthlyExpenses,
              `penny-pocket-${selectedMonth}-records.csv`,
              language,
            )
          }
        >
          <Download size={16} aria-hidden="true" />
          {t("导出本月")}
        </Button>
      </PageHeader>

      <Card className="mb-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("月份")}>
            <MonthSelect
              months={months}
              value={selectedMonth}
              onChange={setSelectedMonth}
            />
          </Field>
          <Field label={t("分类")}>
            <Select
              value={selectedCategory}
              onChange={(event) =>
                setSelectedCategory(event.target.value as CategoryFilter)
              }
            >
              <option value="All">{t("全部分类")}</option>
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {t(getCategoryDisplay(categories, category.name))}
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </Card>

      {editingExpense ? (
        <Card className="mb-4">
          <div className="mb-3">
            <h2 className="text-sm font-semibold">{t("编辑记录")}</h2>
            <p className="mt-1 text-xs text-muted">
              {t("更改只会保存在当前浏览器中。")}
            </p>
          </div>
          <ExpenseForm
            categories={categories}
            key={editingExpense.id}
            expense={editingExpense}
            submitLabel={t("更新记录")}
            onCancel={() => setEditingExpense(null)}
            onSubmit={(input) => {
              editExpense(editingExpense.id, input);
              setEditingExpense(null);
            }}
          />
        </Card>
      ) : null}

      <ExpenseList
        categories={categories}
        expenses={filteredExpenses}
        onEdit={setEditingExpense}
        onDelete={(id) => {
          if (editingExpense?.id === id) setEditingExpense(null);
          deleteExpense(id);
        }}
      />
    </>
  );
}
