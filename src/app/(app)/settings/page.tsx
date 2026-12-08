"use client";
import {
  ArrowDown,
  ArrowUp,
  CirclePlus,
  Pause,
  Pencil,
  Play,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { CategoryIcon, categoryIcons } from "@/components/categoryIcons";
import { PageHeader } from "@/components/PageHeader";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { useCategories } from "@/hooks/useCategories";
import { useExpenses } from "@/hooks/useExpenses";
import { useRecurringExpenses } from "@/hooks/useRecurringExpenses";
import { getOtherCategoryName } from "@/lib/categories";
import { currentMonthKey } from "@/lib/date";
import { usePreferences } from "@/components/PreferencesProvider";
import { CurrencySettings } from "@/components/CurrencySettings";
import { PaymentSettings } from "@/components/PaymentSettings";
import { currencies, currencyDecimals } from "@/lib/currency";
import {
  warmCategoryColors,
  type CategoryDefinition,
  type CategoryIconName,
  type RecurringExpense,
  type RecurringExpenseInput,
} from "@/lib/types";
type CategoryFormState = {
  name: string;
  icon: CategoryIconName;
  color: string;
};
type RecurringFormState = {
  name: string;
  amount: string;
  currency: string;
  category: string;
  memo: string;
  dayOfMonth: string;
  startMonth: string;
  active: boolean;
};
const iconOptions = Object.keys(categoryIcons) as CategoryIconName[];
export default function SettingsPage() {
  const { t } = usePreferences();
  const [categoryError, setCategoryError] = useState(false);
  const {
    categories,
    addCategory,
    editCategory,
    deleteCategory,
    moveCategory,
  } = useCategories();
  const { renameCategory, moveCategoryRecords } = useExpenses();
  const recurring = useRecurringExpenses();
  const [editingCategory, setEditingCategory] =
    useState<CategoryDefinition | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryDefinition | null>(
    null,
  );
  const [moveTarget, setMoveTarget] = useState("");
  const [categoryForm, setCategoryForm] = useState<CategoryFormState>({
    name: "",
    icon: "MoreHorizontal",
    color: warmCategoryColors[0],
  });
  const categoryNames = useMemo(
    () => categories.map((category) => category.name),
    [categories],
  );
  const otherCategoryName = getOtherCategoryName(categories);
  function resetCategoryForm() {
    setEditingCategory(null);
    setCategoryForm({
      name: "",
      icon: "MoreHorizontal",
      color: warmCategoryColors[0],
    });
  }
  function submitCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = categoryForm.name.trim();
    if (
      !name ||
      categories.some(
        (item) =>
          item.id !== editingCategory?.id &&
          item.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      )
    ) {
      setCategoryError(true);
      return;
    }
    setCategoryError(false);
    if (editingCategory) {
      const oldName = editingCategory.name;
      editCategory(editingCategory.id, {
        name,
        icon: categoryForm.icon,
        color: categoryForm.color,
      });
      if (oldName !== name) {
        renameCategory(oldName, name);
        recurring.renameCategory(oldName, name);
      }
    } else {
      addCategory({
        name,
        icon: categoryForm.icon,
        color: categoryForm.color,
      });
    }
    resetCategoryForm();
  }
  function confirmDeleteCategory() {
    if (!deleteTarget) return;
    const fallbackTarget =
      categories.find(
        (category) =>
          category.id !== deleteTarget.id &&
          category.name === otherCategoryName,
      )?.name ??
      categories.find((category) => category.id !== deleteTarget.id)?.name ??
      otherCategoryName;
    const targetName =
      moveTarget && moveTarget !== deleteTarget.name
        ? moveTarget
        : fallbackTarget;
    moveCategoryRecords(deleteTarget.name, targetName);
    recurring.moveCategoryRecords(deleteTarget.name, targetName);
    deleteCategory(deleteTarget.id);
    setDeleteTarget(null);
    setMoveTarget("");
  }
  return (
    <>
      <PageHeader
        title={t("设置")}
        description={t("自定义分类、图标、颜色，并管理每月固定支出。")}
      />

      <CurrencySettings />
      <PaymentSettings />

      <div
        id="categories"
        className="grid scroll-mt-24 gap-4 xl:grid-cols-[1.05fr_0.95fr]"
      >
        <Card>
          <div className="mb-4">
            <h2 className="text-sm font-semibold">{t("管理分类")}</h2>
            <p className="mt-1 text-xs leading-5 text-muted">
              {t("分类会自动用于添加支出、筛选、统计和图表。")}
            </p>
          </div>

          <form
            data-testid="category-form"
            className="mb-4 grid gap-4 rounded-lg bg-cream p-3"
            onSubmit={submitCategory}
          >
            <Field label={t("分类名称")}>
              <Input
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm((form) => ({
                    ...form,
                    name: event.target.value,
                  }))
                }
                placeholder={t("例如：住院、旅行、宠物")}
                maxLength={40}
                required
              />
            </Field>

            <Field label={t("图标")}>
              <div className="grid grid-cols-6 gap-2 sm:grid-cols-8">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    aria-label={icon}
                    title={icon}
                    className={`grid size-10 place-items-center rounded-md border transition ${
                      categoryForm.icon === icon
                        ? "border-yen bg-peach text-yen"
                        : "border-line bg-paper text-muted"
                    }`}
                    onClick={() =>
                      setCategoryForm((form) => ({ ...form, icon }))
                    }
                  >
                    <CategoryIcon icon={icon} size={18} />
                  </button>
                ))}
              </div>
            </Field>

            <Field label={t("暖色")}>
              <div className="flex flex-wrap gap-2">
                {warmCategoryColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    aria-label={color}
                    title={color}
                    className={`size-9 rounded-full border-2 ${categoryForm.color === color ? "border-ink" : "border-paper"}`}
                    style={{ backgroundColor: color }}
                    onClick={() =>
                      setCategoryForm((form) => ({ ...form, color }))
                    }
                  />
                ))}
              </div>
            </Field>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              {editingCategory ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={resetCategoryForm}
                >
                  {t("取消")}
                </Button>
              ) : null}
              <Button type="submit">
                <CirclePlus size={16} aria-hidden="true" />
                {editingCategory ? t("保存分类") : t("新增分类")}
              </Button>
            </div>
            {categoryError ? (
              <p role="alert" className="text-xs text-red-700">
                {t("名称不能为空或重复。")}
              </p>
            ) : null}
          </form>

          <div className="grid gap-2">
            {categories.map((category, index) => (
              <div
                key={category.id}
                data-category-id={category.id}
                className="grid gap-3 rounded-lg border border-line bg-cream p-3 sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="grid size-10 shrink-0 place-items-center rounded-lg text-white"
                    style={{ backgroundColor: category.color }}
                  >
                    <CategoryIcon icon={category.icon} size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="break-words text-sm font-semibold text-ink">
                      {t(category.name)}
                    </p>
                    <p className="text-xs text-muted">{category.color}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <Button
                    type="button"
                    variant="secondary"
                    className="size-10 px-0"
                    aria-label={t("上移")}
                    onClick={() => moveCategory(category.id, -1)}
                    disabled={index === 0}
                  >
                    <ArrowUp size={15} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="size-10 px-0"
                    aria-label={t("下移")}
                    onClick={() => moveCategory(category.id, 1)}
                    disabled={index === categories.length - 1}
                  >
                    <ArrowDown size={15} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="size-10 px-0"
                    aria-label={t("编辑分类")}
                    onClick={() => {
                      setEditingCategory(category);
                      setCategoryForm({
                        name: t(category.name),
                        icon: category.icon,
                        color: category.color,
                      });
                    }}
                  >
                    <Pencil size={15} aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    className="size-10 px-0"
                    aria-label={t("删除分类")}
                    onClick={() => {
                      setDeleteTarget(category);
                      setMoveTarget(
                        categories.find(
                          (item) =>
                            item.id !== category.id &&
                            item.name === otherCategoryName,
                        )?.name ??
                          categories.find((item) => item.id !== category.id)
                            ?.name ??
                          "",
                      );
                    }}
                    disabled={categories.length <= 1}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {deleteTarget ? (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-category-title"
              className="mt-4 rounded-lg border border-[#efc2a0] bg-[#fff0df] p-4"
            >
              <h3
                id="delete-category-title"
                className="text-sm font-semibold text-ink"
              >
                {t("确认删除分类")} · {t(deleteTarget.name)}
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted">
                {t("请选择这个分类下的历史记录要移动到哪里。")}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <Field label={t("移动到")}>
                  <Select
                    value={moveTarget}
                    onChange={(event) => setMoveTarget(event.target.value)}
                  >
                    {categories
                      .filter((category) => category.id !== deleteTarget.id)
                      .map((category) => (
                        <option key={category.id} value={category.name}>
                          {t(category.name)}
                        </option>
                      ))}
                  </Select>
                </Field>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setDeleteTarget(null)}
                  >
                    {t("取消")}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    onClick={confirmDeleteCategory}
                  >
                    {t("删除并移动")}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </Card>

        <RecurringSettings
          categories={categories}
          categoryNames={categoryNames}
          recurring={recurring}
        />
      </div>
    </>
  );
}
function RecurringSettings({
  categories,
  categoryNames,
  recurring,
}: {
  categories: CategoryDefinition[];
  categoryNames: string[];
  recurring: ReturnType<typeof useRecurringExpenses>;
}) {
  const { t, currency, money } = usePreferences();
  const [editing, setEditing] = useState<RecurringExpense | null>(null);
  const [form, setForm] = useState<RecurringFormState>(() =>
    initialRecurringForm(categoryNames[0]),
  );
  function resetForm() {
    setEditing(null);
    setForm(initialRecurringForm(categoryNames[0]));
  }
  function submitRecurring(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input: RecurringExpenseInput = {
      name: form.name.trim(),
      amount: Number(form.amount),
      currency: form.currency || currency,
      category: categoryNames.includes(form.category)
        ? form.category
        : categoryNames[0] || "Other",
      memo: form.memo,
      dayOfMonth: Number(form.dayOfMonth),
      startMonth: form.startMonth,
      active: form.active,
    };
    if (
      !input.name ||
      !Number.isFinite(input.amount) ||
      input.amount <= 0 ||
      !Number.isInteger(input.dayOfMonth) ||
      input.dayOfMonth < 1 ||
      input.dayOfMonth > 31 ||
      !/^\d{4}-\d{2}$/.test(input.startMonth)
    )
      return;
    if (editing) recurring.editRecurringExpense(editing.id, input);
    else recurring.addRecurringExpense(input);
    resetForm();
  }
  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-sm font-semibold">{t("固定支出")}</h2>
        <p className="mt-1 text-xs leading-5 text-muted">
          {t("适合房租、电话费、保险、订阅等每月支出。")}
        </p>
      </div>

      <form
        data-testid="recurring-form"
        className="mb-4 grid gap-4 rounded-lg bg-cream p-3"
        onSubmit={submitRecurring}
      >
        <Field label={t("名称")}>
          <Input
            value={form.name}
            onChange={(event) =>
              setForm((current) => ({ ...current, name: event.target.value }))
            }
            placeholder={t("例如：房租、电话费")}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("金额")}>
            <Input
              value={form.amount}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  amount: event.target.value,
                }))
              }
              type="number"
              min={1 / 10 ** currencyDecimals(form.currency || currency)}
              step={1 / 10 ** currencyDecimals(form.currency || currency)}
              inputMode="decimal"
              required
            />
          </Field>
          <Field label={t("分类")}>
            <Select
              value={
                categoryNames.includes(form.category)
                  ? form.category
                  : (categoryNames[0] ?? "Other")
              }
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  category: event.target.value,
                }))
              }
            >
              {categories.map((category) => (
                <option key={category.id} value={category.name}>
                  {t(category.name)}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label={t("币种")}>
          <Select
            value={form.currency || currency}
            onChange={(e) =>
              setForm((current) => ({ ...current, currency: e.target.value }))
            }
          >
            {currencies.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("每月几号")}>
            <Input
              value={form.dayOfMonth}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  dayOfMonth: event.target.value,
                }))
              }
              type="number"
              min="1"
              max="31"
              required
              inputMode="numeric"
            />
          </Field>
          <Field label={t("开始月份")}>
            <Input
              value={form.startMonth}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  startMonth: event.target.value,
                }))
              }
              type="month"
              required
            />
          </Field>
        </div>
        <Field label={t("备注")}>
          <Textarea
            value={form.memo}
            onChange={(event) =>
              setForm((current) => ({ ...current, memo: event.target.value }))
            }
            placeholder={t("自动生成记录时会带入备注")}
          />
        </Field>
        <label className="flex min-h-11 items-center gap-3 rounded-md bg-paper px-3 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                active: event.target.checked,
              }))
            }
            className="size-4 accent-yen"
          />
          {t("启用这项固定支出")}
        </label>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {editing ? (
            <Button type="button" variant="secondary" onClick={resetForm}>
              {t("取消")}
            </Button>
          ) : null}
          <Button type="submit">
            {editing ? t("保存固定支出") : t("新增固定支出")}
          </Button>
        </div>
      </form>

      <div className="grid gap-2">
        {recurring.recurringExpenses.map((expense) => (
          <div
            key={expense.id}
            className="rounded-lg border border-line bg-cream p-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words text-sm font-semibold text-ink">
                  {t(expense.name)}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {t("每月")} {expense.dayOfMonth} · {t(expense.category)} ·{" "}
                  {money(expense.amount, expense.currency ?? "JPY")}
                </p>
                {expense.memo ? (
                  <p className="mt-2 text-xs leading-5 text-muted">
                    {t(expense.memo)}
                  </p>
                ) : null}
              </div>
              <span className="shrink-0 rounded-full bg-paper px-2 py-1 text-[11px] text-muted">
                {expense.active ? t("启用") : t("暂停")}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => recurring.toggleRecurringExpense(expense.id)}
              >
                {expense.active ? <Pause size={15} /> : <Play size={15} />}
                {expense.active ? t("暂停") : t("启用")}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditing(expense);
                  setForm({
                    name: t(expense.name),
                    amount: String(expense.amount),
                    currency: expense.currency ?? "JPY",
                    category: expense.category,
                    memo: expense.memo,
                    dayOfMonth: String(expense.dayOfMonth),
                    startMonth: expense.startMonth,
                    active: expense.active,
                  });
                }}
              >
                <Pencil size={15} />
                {t("编辑")}
              </Button>
              <Button
                type="button"
                variant="danger"
                onClick={() => {
                  if (window.confirm(t("确认删除？") + " " + t(expense.name))) {
                    recurring.deleteRecurringExpense(expense.id);
                  }
                }}
              >
                <Trash2 size={15} />
                {t("删除")}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
function initialRecurringForm(category = "Other"): RecurringFormState {
  return {
    name: "",
    amount: "",
    currency: "",
    category,
    memo: "",
    dayOfMonth: "1",
    startMonth: currentMonthKey(),
    active: true,
  };
}
