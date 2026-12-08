import { format, isValid, parseISO } from "date-fns";
import { locales, type Language } from "@/lib/i18n";

export function todayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function monthKey(date: string) {
  return date.slice(0, 7);
}

export function currentMonthKey() {
  return format(new Date(), "yyyy-MM");
}

export function displayDate(date: string, language: Language = "ja") {
  const parsed = parseISO(date);
  if (!isValid(parsed)) return date;
  return new Intl.DateTimeFormat(locales[language], {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export function displayMonth(month: string, language: Language = "ja") {
  const parsed = parseISO(`${month}-01`);
  if (!isValid(parsed)) return month;
  return new Intl.DateTimeFormat(locales[language], {
    year: "numeric",
    month: "long",
  }).format(parsed);
}

export function daysElapsedInMonth(month: string) {
  const now = new Date();
  const [year, monthIndex] = month.split("-").map(Number);
  const lastDay = new Date(year, monthIndex, 0).getDate();
  const isCurrentMonth =
    now.getFullYear() === year && now.getMonth() + 1 === monthIndex;
  return isCurrentMonth ? now.getDate() : lastDay;
}
