"use client";

import Link from "next/link";
import { CirclePlus, Download } from "lucide-react";
import { useMemo, useState } from "react";
import { ExpenseList } from "@/components/ExpenseList";
import { MonthSelect } from "@/components/MonthSelect";
import { PageHeader } from "@/components/PageHeader";
import { SpendingChart } from "@/components/SpendingChart";
import { CategoryIcon } from "@/components/categoryIcons";
import { Button, Card, EmptyState } from "@/components/ui";
import { useCategories } from "@/hooks/useCategories";
import { useExpenses } from "@/hooks/useExpenses";
import { useRecurringExpenses } from "@/hooks/useRecurringExpenses";
import { getCategoryColor, getCategoryDisplay, getCategoryIcon } from "@/lib/categories";
import { availableMonths, calculateStats, downloadCSV, filterByMonth } from "@/lib/expenses";
import { currentMonthKey, displayDate } from "@/lib/date";
import { formatJPY } from "@/lib/format";

export default function DashboardPage() {
  const { categories } = useCategories();
  const { expenses, isReady, addExpenses } = useExpenses();
  const { activeRecurringExpenses, generateForMonth } = useRecurringExpenses();
  const months = useMemo(() => availableMonths(expenses), [expenses]);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey());
  const monthlyExpenses = useMemo(
    () => filterByMonth(expenses, selectedMonth),
    [expenses, selectedMonth]
  );
  const stats = useMemo(
    () => calculateStats(expenses, selectedMonth, categories),
    [categories, expenses, selectedMonth]
  );
  const topCategories = categories
    .map((category) => ({ category: category.name, total: stats.categoryTotals[category.name] ?? 0 }))
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);
  const upcomingRecurring = activeRecurringExpenses
    .filter((expense) => expense.startMonth <= selectedMonth)
    .sort((a, b) => a.dayOfMonth - b.dayOfMonth);

  return (
    <>
      <PageHeader
        title="仪表盘"
        description="按月查看日元支出，快速掌握交通用车成本和最近记录。"
      >
        <Button variant="secondary" onClick={() => downloadCSV(expenses, "pocket-yen-all-records.csv")}>
          <Download size={16} aria-hidden="true" />
          导出全部
        </Button>
        <Link href="/add" className="hidden md:block">
          <Button>
            <CirclePlus size={16} aria-hidden="true" />
            添加支出
          </Button>
        </Link>
      </PageHeader>

      <div className="mb-4 max-w-sm">
        <MonthSelect months={months} value={selectedMonth} onChange={setSelectedMonth} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="本月合计" value={formatJPY(stats.monthlyTotal)} accent="text-yen" />
        <StatCard label="日均支出" value={formatJPY(Math.round(stats.dailyAverage))} />
        <StatCard label="不含房租" value={formatJPY(stats.totalExcludingRent)} />
        <StatCard label="用车相关" value={formatJPY(stats.carRelatedTotal)} accent="text-plum" />
      </div>

      <Card className="mt-4">
        <div className="mb-3">
          <h2 className="text-sm font-semibold">支出可视化</h2>
          <p className="mt-1 text-xs leading-5 text-muted">切换图表类型和统计维度，查看这个月份的钱花在哪里。</p>
        </div>
        <SpendingChart categories={categories} expenses={monthlyExpenses} />
      </Card>

      <Card className="mt-4">
        <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold">本月固定支出</h2>
            <p className="mt-1 text-xs leading-5 text-muted">可将未生成的月费转成普通支出记录，系统会避免重复生成。</p>
          </div>
          <Button
            type="button"
            onClick={() => {
              const generated = generateForMonth(selectedMonth);
              if (generated.length) addExpenses(generated);
            }}
          >
            生成本月固定支出
          </Button>
        </div>
        {upcomingRecurring.length ? (
          <div className="grid gap-2">
            {upcomingRecurring.slice(0, 4).map((expense) => {
              const generated = expense.generatedMonths.includes(selectedMonth);
              return (
                <div
                  key={expense.id}
                  className="flex items-center justify-between gap-3 rounded-lg bg-cream px-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-ink">{expense.name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {selectedMonth}-{String(expense.dayOfMonth).padStart(2, "0")} · {expense.category}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-cocoa">{formatJPY(expense.amount)}</p>
                    <p className="mt-1 text-[11px] text-muted">{generated ? "已生成" : "待生成"}</p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState title="暂无固定支出" description="可以在设置页添加房租、电话费、保险等月费。" />
        )}
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.15fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">分类合计</h2>
            <span className="text-xs text-muted">{monthlyExpenses.length} 条记录</span>
          </div>

          {topCategories.length ? (
            <div className="grid gap-3">
              {topCategories.map((item) => {
                const percent = stats.monthlyTotal ? (item.total / stats.monthlyTotal) * 100 : 0;
                return (
                  <div key={item.category}>
                    <div className="mb-1.5 flex items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-ink">
                        <CategoryIcon icon={getCategoryIcon(categories, item.category)} size={14} />
                        {getCategoryDisplay(categories, item.category)}
                      </span>
                      <span className="text-muted">{formatJPY(item.total)}</span>
                    </div>
                    <div className="h-2 rounded-full bg-peach/35">
                      <div
                        className="h-2 rounded-full bg-yen"
                        style={{
                          width: `${Math.max(percent, 4)}%`,
                          backgroundColor: getCategoryColor(categories, item.category)
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState title="暂无分类合计" description="这个月份还没有支出记录。" />
          )}
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">最新记录</h2>
            <Link href="/records" className="text-xs font-medium text-yen hover:underline">
              查看全部
            </Link>
          </div>
          {isReady ? (
            <ExpenseList categories={categories} expenses={monthlyExpenses.slice(0, 5)} compact />
          ) : (
            <EmptyState title="正在读取记录" description="正在检查此设备上的本地数据。" />
          )}
        </Card>
      </div>

      <Card className="mt-4">
        <h2 className="text-sm font-semibold">支出最高的一天</h2>
        <p className="mt-2 text-sm text-muted">
          {stats.biggestExpenseDay
            ? `${displayDate(stats.biggestExpenseDay.date)} • ${formatJPY(stats.biggestExpenseDay.total)}`
            : "这个月份还没有记录支出日期。"}
        </p>
      </Card>
    </>
  );
}

function StatCard({
  label,
  value,
  accent = "text-ink"
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <Card>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className={`mt-2 break-words text-2xl font-semibold tracking-normal ${accent}`}>{value}</p>
    </Card>
  );
}
