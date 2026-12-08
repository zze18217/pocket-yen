"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { Button, Field, Input } from "@/components/ui";

export function PaymentSettings() {
  const { t } = usePreferences();
  const { methods, add, rename, remove } = usePaymentMethods();
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState(false);
  return (
    <section className="mb-6 border-b border-line pb-6">
      <h2 className="mb-4 text-sm font-semibold">{t("管理支付方式")}</h2>
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const next = name.trim();
          if (
            !next ||
            methods.some(
              (item) =>
                item !== editing &&
                item.toLocaleLowerCase() === next.toLocaleLowerCase(),
            )
          ) {
            setError(true);
            return;
          }
          if (editing !== null) rename(editing, next);
          else add(next);
          setEditing(null);
          setName("");
          setError(false);
        }}
      >
        <div className="min-w-0 flex-1">
          <Field label={t("支付方式名称")}>
            <Input
              value={name}
              maxLength={40}
              required
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
        </div>
        {editing !== null ? (
          <Button
            variant="secondary"
            type="button"
            onClick={() => {
              setEditing(null);
              setName("");
            }}
          >
            {t("取消")}
          </Button>
        ) : null}
        <Button type="submit">
          {t(editing !== null ? "保存支付方式" : "新增支付方式")}
        </Button>
      </form>
      {error ? (
        <p role="alert" className="mt-2 text-xs text-red-700">
          {t("名称不能为空或重复。")}
        </p>
      ) : null}
      <div className="mt-3 divide-y divide-line">
        {methods.map((method) => (
          <div
            key={method}
            className="flex min-h-14 items-center justify-between gap-3 py-2"
          >
            <span className="min-w-0 break-words text-sm">{t(method)}</span>
            <div className="flex shrink-0 gap-2">
              <Button
                variant="secondary"
                aria-label={t("编辑") + " " + t(method)}
                title={t("编辑")}
                onClick={() => {
                  setEditing(method);
                  setName(method);
                }}
              >
                <Pencil size={16} />
              </Button>
              <Button
                variant="danger"
                aria-label={t("删除") + " " + t(method)}
                title={t("删除")}
                onClick={() => {
                  if (
                    window.confirm(
                      t("确认删除？") +
                        " " +
                        t(method) +
                        "\n" +
                        t("删除后历史记录改为未指定。"),
                    )
                  ) {
                    remove(method);
                    if (editing === method) {
                      setEditing(null);
                      setName("");
                    }
                  }
                }}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
