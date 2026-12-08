"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { usePreferences } from "@/components/PreferencesProvider";
import { Button, Field, Input, Select } from "@/components/ui";
import { currencies, type Currency } from "@/lib/currency";
import { locales } from "@/lib/i18n";

export function CurrencySettings() {
  const {
    t,
    language,
    currency,
    setCurrency,
    money,
    convert,
    rates,
    ratesLoading,
    ratesError,
    refreshRates,
  } = usePreferences();
  const [amount, setAmount] = useState("1000");
  const [from, setFrom] = useState("JPY");
  const [to, setTo] = useState("CNY");
  const result = convert(Number(amount), from, to);
  return (
    <section className="mb-6 border-b border-line pb-6">
      <h2 className="mb-4 text-sm font-semibold">{t("币种与汇率")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("默认币种")}>
          <Select
            value={currency}
            onChange={(e) => setCurrency(e.target.value as Currency)}
          >
            {currencies.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </Select>
        </Field>
        <div className="flex items-end">
          <Button
            variant="secondary"
            onClick={() => void refreshRates()}
            disabled={ratesLoading}
          >
            <RefreshCw
              size={16}
              className={ratesLoading ? "animate-spin" : ""}
            />
            {t(ratesLoading ? "正在更新汇率" : "刷新汇率")}
          </Button>
        </div>
      </div>
      <div
        className="mt-3 space-y-1 text-xs leading-5 text-muted"
        aria-live="polite"
      >
        {rates ? (
          <p>
            {t("汇率更新时间")}:{" "}
            {new Date(rates.updatedAt).toLocaleString(locales[language])}
          </p>
        ) : null}
        {ratesError ? (
          <p role="alert" className="text-red-700">
            {t("汇率获取失败")}
            {rates ? " · " + t("使用缓存汇率") : ""}
          </p>
        ) : null}
        <p>
          {t("每日更新的参考汇率")} ·{" "}
          <a
            className="underline"
            href="https://www.exchangerate-api.com"
            target="_blank"
            rel="noreferrer"
          >
            ExchangeRate-API
          </a>
        </p>
        <p>{t("按最新汇率估算，保留原始金额与币种。")}</p>
      </div>
      <h3 className="mb-3 mt-5 text-sm font-semibold">{t("汇率换算")}</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="col-span-2 sm:col-span-1">
          <Field label={t("金额")}>
            <Input
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Field>
        </div>
        <Field label={t("从")}>
          <Select value={from} onChange={(e) => setFrom(e.target.value)}>
            {currencies.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </Select>
        </Field>
        <Field label={t("到")}>
          <Select value={to} onChange={(e) => setTo(e.target.value)}>
            {currencies.map((code) => (
              <option key={code}>{code}</option>
            ))}
          </Select>
        </Field>
      </div>
      <output
        className="mt-4 block break-words text-xl font-semibold text-cocoa"
        aria-live="polite"
      >
        {amount !== "" &&
        Number.isFinite(Number(amount)) &&
        Number(amount) >= 0 &&
        result !== null
          ? "≈ " + money(result, to)
          : "—"}
      </output>
    </section>
  );
}
