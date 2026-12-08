"use client";
import { usePreferences } from "@/components/PreferencesProvider";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";
import { ExpenseForm } from "@/components/ExpenseForm";
import { PageHeader } from "@/components/PageHeader";
import { useCategories } from "@/hooks/useCategories";
import { useExpenses } from "@/hooks/useExpenses";
export default function AddExpensePage() {
  const { t } = usePreferences();
  const router = useRouter();
  const { categories } = useCategories();
  const { addExpense } = useExpenses();
  return (
    <>
      <PageHeader
        title={t("添加支出")}
        description={t("记录日常日元支出，可选择分类、备注和支付方式。")}
      />

      <Card className="max-w-2xl">
        <ExpenseForm
          categories={categories}
          submitLabel={t("保存支出")}
          onSubmit={(input) => {
            addExpense(input);
            router.push("/");
          }}
        />
      </Card>
    </>
  );
}
