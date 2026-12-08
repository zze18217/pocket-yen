"use client";

import { useRouter } from "next/navigation";
import { Card } from "@/components/ui";
import { ExpenseForm } from "@/components/ExpenseForm";
import { PageHeader } from "@/components/PageHeader";
import { useCategories } from "@/hooks/useCategories";
import { useExpenses } from "@/hooks/useExpenses";

export default function AddExpensePage() {
  const router = useRouter();
  const { categories } = useCategories();
  const { addExpense } = useExpenses();

  return (
    <>
      <PageHeader
        title="添加支出"
        description="记录日常日元支出，可选择分类、备注和支付方式。"
      />

      <Card className="max-w-2xl">
        <ExpenseForm
          categories={categories}
          submitLabel="保存支出"
          onSubmit={(input) => {
            addExpense(input);
            router.push("/");
          }}
        />
      </Card>
    </>
  );
}
