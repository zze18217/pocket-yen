"use client";

import Link from "next/link";
import { Save, Settings } from "lucide-react";
import { useState } from "react";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { usePreferences } from "@/components/PreferencesProvider";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { todayISO } from "@/lib/date";
import { currencies, currencyDecimals, roundAmount } from "@/lib/currency";
import {
  defaultCategoryDefinitions,
  type CategoryDefinition,
  type Expense,
  type ExpenseInput,
} from "@/lib/types";

export function ExpenseForm({
  categories = defaultCategoryDefinitions,
  expense,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  categories?: CategoryDefinition[];
  expense?: Expense;
  submitLabel: string;
  onSubmit: (input: ExpenseInput) => void;
  onCancel?: () => void;
}) {
  const { t, currency, money, convert } = usePreferences();
  const { methods } = usePaymentMethods();
  const [form, setForm] = useState({
    date: expense?.date ?? todayISO(),
    amount: expense ? String(expense.amount) : "",
    category: expense?.category ?? "",
    currency: expense?.currency ?? (expense ? "JPY" : ""),
    memo: expense?.memo ?? "",
    paymentMethod: expense?.paymentMethod ?? "",
  });
  const [error, setError] = useState("");
  const selectedCurrency = form.currency || currency;
  const category = categories.some((item) => item.name === form.category)
    ? form.category
    : (categories[0]?.name ?? "Other");
  const converted = convert(Number(form.amount), selectedCurrency);
  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const amount = roundAmount(Number(form.amount), selectedCurrency);
        if (!form.date) {
          setError(t("请选择日期。"));
          return;
        }
        if (!Number.isFinite(amount) || amount <= 0) {
          setError(t("请输入大于 0 的金额。"));
          return;
        }
        onSubmit({ ...form, category, amount, currency: selectedCurrency });
        setError("");
        if (!expense)
          setForm((current) => ({ ...current, amount: "", memo: "" }));
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("日期")}>
          <Input
            required
            type="date"
            value={form.date}
            onChange={(e) => update("date", e.target.value)}
          />
        </Field>
        <Field label={t("币种")}>
          <Select
            value={selectedCurrency}
            onChange={(e) => update("currency", e.target.value)}
          >
            {currencies.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label={t("金额")}>
        <Input
          required
          type="number"
          min={1 / 10 ** currencyDecimals(selectedCurrency)}
          step={1 / 10 ** currencyDecimals(selectedCurrency)}
          inputMode="decimal"
          value={form.amount}
          onChange={(e) => update("amount", e.target.value)}
          placeholder="0"
        />
      </Field>
      {form.amount && selectedCurrency !== currency ? (
        <p className="text-xs text-muted">
          {converted === null
            ? t("缺少汇率，暂无法合并不同币种的统计。")
            : "≈ " + money(converted)}
        </p>
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("分类")}>
          <Select
            value={category}
            onChange={(e) => update("category", e.target.value)}
          >
            {categories.map((item) => (
              <option key={item.id} value={item.name}>
                {t(item.name)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("支付方式")}>
          <Select
            value={form.paymentMethod}
            onChange={(e) => update("paymentMethod", e.target.value)}
          >
            <option value="">{t("可选")}</option>
            {methods.map((item) => (
              <option key={item} value={item}>
                {t(item)}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Link
        href="/settings"
        className="inline-flex items-center gap-2 text-xs text-yen"
      >
        <Settings size={14} />
        {t("管理分类")} · {t("管理支付方式")}
      </Link>
      <Field label={t("备注")}>
        <Textarea
          value={form.memo}
          onChange={(e) => update("memo", e.target.value)}
          maxLength={500}
          placeholder={t("学校附近午餐、交通卡充值、医院就诊...")}
        />
      </Field>
      {error ? (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t("取消")}
          </Button>
        ) : null}
        <Button type="submit">
          <Save size={16} />
          {t(submitLabel)}
        </Button>
      </div>
    </form>
  );
}
