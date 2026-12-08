"use client";

import { Select } from "@/components/ui";
import { currentMonthKey, displayMonth } from "@/lib/date";
import { usePreferences } from "@/components/PreferencesProvider";

export function MonthSelect({
  months,
  value,
  onChange,
}: {
  months: string[];
  value: string;
  onChange: (month: string) => void;
}) {
  const { t, language } = usePreferences();
  const options = Array.from(new Set([currentMonthKey(), ...months])).sort(
    (a, b) => b.localeCompare(a),
  );

  return (
    <Select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={t("筛选月份")}
    >
      {options.map((month) => (
        <option key={month} value={month}>
          {displayMonth(month, language)}
        </option>
      ))}
    </Select>
  );
}
