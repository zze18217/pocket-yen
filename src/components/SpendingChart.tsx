"use client";
import { useState } from "react";
import Link from "next/link";
import { Settings } from "lucide-react";
import { useLocalData } from "@/hooks/useLocalData";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CategoryIcon } from "@/components/categoryIcons";
import { Button, EmptyState, Field, Select } from "@/components/ui";
import {
  getCategoryColor,
  getCategoryDisplay,
  getCategoryIcon,
} from "@/lib/categories";
import { usePreferences } from "@/components/PreferencesProvider";
import {
  defaultCategoryDefinitions,
  type CategoryDefinition,
  type Expense,
} from "@/lib/types";
type ChartKind = "pie" | "bar";
type VisualMode = "selected" | "category" | "daily";
type ChartItem = {
  key: string;
  name: string;
  amount: number;
  category?: string;
  color?: string;
};
const chartColors = [
  "#d97706",
  "#b45309",
  "#f59e0b",
  "#92400e",
  "#c2410c",
  "#ea580c",
];
const defaultShortcuts = ["food", "rent"];
export function SpendingChart({
  categories = defaultCategoryDefinitions,
  expenses,
}: {
  categories?: CategoryDefinition[];
  expenses: Expense[];
}) {
  const { t, money } = usePreferences();
  const [chartKind, setChartKind] = useState<ChartKind>("pie");
  const [visualMode, setVisualMode] = useState<VisualMode>("selected");
  const [selectedId, setSelectedId] = useState("food");
  const [editingShortcuts, setEditingShortcuts] = useState(false);
  const { value: shortcutIds, set: setShortcutIds } = useLocalData(
    "pocket-yen-chart-shortcuts",
    defaultShortcuts,
  );
  const shortcuts = shortcutIds.flatMap((id) =>
    categories.filter((item) => item.id === id),
  );
  const selected =
    shortcuts.find((item) => item.id === selectedId) ?? shortcuts[0];
  const scopedExpenses =
    visualMode === "selected" && selected
      ? expenses.filter((item) => item.category === selected.name)
      : expenses;
  const shortcutLabel = (category: CategoryDefinition) =>
    t(category.name === "Food" ? "吃饭" : category.name);
  const data = buildChartData(scopedExpenses, categories, visualMode);
  return (
    <div>
      <div className="mb-4 grid gap-3">
        <div className="flex rounded-lg border border-line bg-cream p-1">
          <ToggleButton
            active={chartKind === "pie"}
            onClick={() => setChartKind("pie")}
          >
            {t("饼图")}
          </ToggleButton>
          <ToggleButton
            active={chartKind === "bar"}
            onClick={() => setChartKind("bar")}
          >
            {t("柱状图")}
          </ToggleButton>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {shortcuts.map((category) => (
            <Button
              key={category.id}
              type="button"
              variant={
                visualMode === "selected" && selected?.id === category.id
                  ? "primary"
                  : "secondary"
              }
              aria-pressed={
                visualMode === "selected" && selected?.id === category.id
              }
              className="max-w-full break-words px-4 text-sm"
              onClick={() => {
                setSelectedId(category.id);
                setVisualMode("selected");
              }}
            >
              <CategoryIcon icon={category.icon} size={15} />
              {shortcutLabel(category)}
            </Button>
          ))}
          <button
            type="button"
            aria-label={t("编辑图表分类")}
            title={t("编辑图表分类")}
            aria-expanded={editingShortcuts}
            aria-controls="chart-shortcut-settings"
            className="grid size-11 shrink-0 place-items-center rounded-md text-muted transition hover:bg-peach/50 hover:text-ink"
            onClick={() => setEditingShortcuts((current) => !current)}
          >
            <Settings size={19} aria-hidden="true" />
          </button>
        </div>
        {editingShortcuts ? (
          <div
            id="chart-shortcut-settings"
            className="border-t border-line pt-4"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-semibold">{t("编辑图表分类")}</h3>
              <Link
                href="/settings#categories"
                className="text-xs font-medium text-yen underline"
              >
                {t("管理分类")}
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex min-h-11 items-center gap-2 rounded-md bg-cream px-3 py-2 text-xs"
                >
                  <input
                    type="checkbox"
                    className="size-4 shrink-0 accent-yen"
                    checked={shortcutIds.includes(category.id)}
                    onChange={(event) =>
                      setShortcutIds((current) =>
                        event.target.checked
                          ? [...current, category.id]
                          : current.filter((id) => id !== category.id),
                      )
                    }
                  />
                  <CategoryIcon icon={category.icon} size={14} />
                  <span className="min-w-0 break-words">
                    {shortcutLabel(category)}
                  </span>
                </label>
              ))}
            </div>
            <div className="mt-4">
              <Field label={t("图表内容")}>
                <Select
                  value={visualMode}
                  onChange={(event) =>
                    setVisualMode(event.target.value as VisualMode)
                  }
                >
                  <option value="selected">{t("所选分类")}</option>
                  <option value="category">{t("全部分类")}</option>
                  <option value="daily">{t("每日支出")}</option>
                </Select>
              </Field>
            </div>
            <div className="mt-3 flex justify-end">
              <Button
                variant="secondary"
                onClick={() => setEditingShortcuts(false)}
              >
                {t("完成")}
              </Button>
            </div>
          </div>
        ) : null}
        {visualMode !== "selected" || !selected ? (
          <p className="text-xs text-muted">
            {t(visualMode === "daily" ? "每日支出" : "全部分类")}
          </p>
        ) : null}
      </div>

      {data.length ? (
        <div className="h-72 w-full min-w-0 overflow-hidden sm:h-80">
          <ResponsiveContainer width="100%" height="100%">
            {chartKind === "pie" ? (
              <PieChart>
                <Pie
                  data={data}
                  dataKey="amount"
                  nameKey="name"
                  innerRadius="48%"
                  outerRadius="78%"
                  paddingAngle={2}
                  stroke="#fffaf2"
                  strokeWidth={3}
                  isAnimationActive={false}
                >
                  {data.map((item, index) => (
                    <Cell
                      key={item.key}
                      fill={
                        item.color ?? chartColors[index % chartColors.length]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [
                    money(Number(value)),
                    t(String(name)),
                  ]}
                  labelFormatter={(label) => t(String(label))}
                />
              </PieChart>
            ) : (
              <BarChart
                data={data}
                margin={{ bottom: 8, left: -24, right: 6, top: 12 }}
              >
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#7e6e62", fontSize: 11 }}
                  tickFormatter={(value) => t(String(value))}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={16}
                />
                <YAxis
                  tick={{ fill: "#7e6e62", fontSize: 11 }}
                  tickFormatter={(value) =>
                    new Intl.NumberFormat("en", {
                      notation: "compact",
                      maximumFractionDigits: 1,
                    }).format(Number(value))
                  }
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(value) => money(Number(value))}
                  labelFormatter={(label) => t(String(label))}
                />
                <Bar
                  dataKey="amount"
                  name={t("金额")}
                  radius={[8, 8, 3, 3]}
                  isAnimationActive={false}
                >
                  {data.map((item, index) => (
                    <Cell
                      key={item.key}
                      fill={
                        item.color ?? chartColors[index % chartColors.length]
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState
          title={t("暂无图表数据")}
          description={t("这个月份还没有可视化的支出记录。")}
        />
      )}

      {data.length ? (
        <div className="mt-4 grid gap-2">
          {data.map((item, index) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-3 rounded-md bg-cream px-3 py-2 text-xs"
            >
              <span className="inline-flex min-w-0 items-center gap-2 text-ink">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      item.color ?? chartColors[index % chartColors.length],
                  }}
                />
                {item.category ? (
                  <CategoryIcon
                    icon={getCategoryIcon(categories, item.category)}
                    size={14}
                  />
                ) : null}
                <span className="break-words">{t(item.name)}</span>
              </span>
              <span className="shrink-0 font-semibold text-cocoa">
                {money(item.amount)}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
function ToggleButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`min-h-10 flex-1 rounded-md text-sm font-medium transition ${active ? "bg-yen text-white shadow-soft" : "text-muted hover:bg-peach/45 hover:text-ink"}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
function buildChartData(
  expenses: Expense[],
  categories: CategoryDefinition[],
  mode: VisualMode,
): ChartItem[] {
  if (mode === "daily") {
    const totals = new Map<string, number>();
    for (const expense of expenses) {
      totals.set(
        expense.date,
        (totals.get(expense.date) ?? 0) + expense.amount,
      );
    }
    return Array.from(totals.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, amount]) => ({
        key: date,
        name: date.slice(5).replace("-", "/"),
        amount,
      }));
  }
  const totals = new Map<string, number>();
  for (const expense of expenses) {
    totals.set(
      expense.category,
      (totals.get(expense.category) ?? 0) + expense.amount,
    );
  }
  return Array.from(totals.entries())
    .map(([category, amount]) => ({
      key: category,
      name: getCategoryDisplay(categories, category),
      amount,
      category,
      color: getCategoryColor(categories, category),
    }))
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}
