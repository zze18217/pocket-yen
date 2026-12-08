"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { todayISO } from "@/lib/date";
import {
  defaultCategoryDefinitions,
  getCategoryLabel,
  paymentMethodLabels,
  paymentMethods,
  type CategoryDefinition,
  type Expense,
  type ExpenseInput
} from "@/lib/types";

type FormState = {
  date: string;
  amount: string;
  category: ExpenseInput["category"];
  memo: string;
  paymentMethod: ExpenseInput["paymentMethod"];
};

function initialState(categories: CategoryDefinition[], expense?: Expense): FormState {
  return {
    date: expense?.date ?? todayISO(),
    amount: expense ? String(expense.amount) : "",
    category: expense?.category ?? categories[0]?.name ?? "Other",
    memo: expense?.memo ?? "",
    paymentMethod: expense?.paymentMethod ?? ""
  };
}

export function ExpenseForm({
  categories = defaultCategoryDefinitions,
  expense,
  submitLabel,
  onSubmit,
  onCancel
}: {
  categories?: CategoryDefinition[];
  expense?: Expense;
  submitLabel: string;
  onSubmit: (input: ExpenseInput) => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => initialState(categories, expense));
  const [error, setError] = useState("");

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(form.amount);

    if (!form.date) {
      setError("请选择日期。");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("请输入大于 0 的金额。");
      return;
    }

    onSubmit({
      date: form.date,
      amount,
      category: form.category,
      memo: form.memo,
      paymentMethod: form.paymentMethod
    });

    if (!expense) setForm(initialState(categories));
    setError("");
  }

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="日期">
          <Input value={form.date} onChange={(event) => update("date", event.target.value)} type="date" />
        </Field>

        <Field label="金额（日元）">
          <Input
            value={form.amount}
            onChange={(event) => update("amount", event.target.value)}
            inputMode="numeric"
            min="1"
            placeholder="1280"
            type="number"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="分类">
          <Select
            value={form.category}
            onChange={(event) => update("category", event.target.value as FormState["category"])}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.name}>
                {getCategoryLabel(category.name)}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="支付方式">
          <Select
            value={form.paymentMethod}
            onChange={(event) =>
              update("paymentMethod", event.target.value as FormState["paymentMethod"])
            }
          >
            <option value="">可选</option>
            {paymentMethods.map((method) => (
              <option key={method} value={method}>
                {paymentMethodLabels[method]}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="备注">
        <Textarea
          value={form.memo}
          onChange={(event) => update("memo", event.target.value)}
          maxLength={120}
          placeholder="学校附近午餐、交通卡充值、医院就诊..."
        />
      </Field>

      {error ? <p className="text-xs font-medium text-[#9d2525]">{error}</p> : null}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            取消
          </Button>
        ) : null}
        <Button type="submit">
          <Save size={16} aria-hidden="true" />
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
