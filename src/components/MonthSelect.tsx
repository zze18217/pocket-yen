"use client";

import { Select } from "@/components/ui";
import { currentMonthKey, displayMonth } from "@/lib/date";

export function MonthSelect({
  months,
  value,
  onChange
}: {
  months: string[];
  value: string;
  onChange: (month: string) => void;
}) {
  const options = Array.from(new Set([currentMonthKey(), ...months])).sort((a, b) =>
    b.localeCompare(a)
  );

  return (
    <Select value={value} onChange={(event) => onChange(event.target.value)} aria-label="筛选月份">
      {options.map((month) => (
        <option key={month} value={month}>
          {displayMonth(month)}
        </option>
      ))}
    </Select>
  );
}
