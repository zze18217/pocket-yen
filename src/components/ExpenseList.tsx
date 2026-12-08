"use client";

import { Pencil, Trash2 } from "lucide-react";
import { CategoryIcon } from "@/components/categoryIcons";
import { Button, EmptyState } from "@/components/ui";
import { getCategoryColor, getCategoryDisplay, getCategoryIcon } from "@/lib/categories";
import { displayDate } from "@/lib/date";
import { formatJPY } from "@/lib/format";
import {
  defaultCategoryDefinitions,
  paymentMethodLabels,
  type CategoryDefinition,
  type Expense
} from "@/lib/types";

export function ExpenseList({
  categories = defaultCategoryDefinitions,
  expenses,
  compact = false,
  onEdit,
  onDelete
}: {
  categories?: CategoryDefinition[];
  expenses: Expense[];
  compact?: boolean;
  onEdit?: (expense: Expense) => void;
  onDelete?: (id: string) => void;
}) {
  if (!expenses.length) {
    return (
      <EmptyState
        title="还没有支出记录"
        description="添加第一笔记录后，就能看到每月合计和消费趋势。"
      />
    );
  }

  return (
    <div className="grid gap-2">
      {expenses.map((expense) => (
        <article
          key={expense.id}
          className="grid gap-3 rounded-lg border border-line bg-cream p-3 sm:grid-cols-[1fr_auto] sm:items-center"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-sm font-semibold text-ink">{formatJPY(expense.amount)}</p>
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium text-cocoa"
                style={{ backgroundColor: `${getCategoryColor(categories, expense.category)}26` }}
              >
                <CategoryIcon icon={getCategoryIcon(categories, expense.category)} size={13} />
                {getCategoryDisplay(categories, expense.category)}
              </span>
              {expense.paymentMethod ? (
                <span className="text-[11px] text-muted">
                  {paymentMethodLabels[expense.paymentMethod]}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs text-muted">{displayDate(expense.date)}</p>
            {expense.memo ? (
              <p className="mt-2 break-words text-sm leading-5 text-ink">{expense.memo}</p>
            ) : null}
          </div>

          {!compact && (onEdit || onDelete) ? (
            <div className="flex gap-2 sm:justify-end">
              {onEdit ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="size-10 px-0"
                  aria-label="编辑记录"
                  title="编辑记录"
                  onClick={() => onEdit(expense)}
                >
                  <Pencil size={16} aria-hidden="true" />
                </Button>
              ) : null}
              {onDelete ? (
                <Button
                  type="button"
                  variant="danger"
                  className="size-10 px-0"
                  aria-label="删除记录"
                  title="删除记录"
                  onClick={() => onDelete(expense.id)}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          ) : null}
        </article>
      ))}
    </div>
  );
}
