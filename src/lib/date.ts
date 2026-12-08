import { format, isValid, parseISO } from "date-fns";
import { zhCN } from "date-fns/locale";

export function todayISO() {
  return format(new Date(), "yyyy-MM-dd");
}

export function monthKey(date: string) {
  return date.slice(0, 7);
}

export function currentMonthKey() {
  return format(new Date(), "yyyy-MM");
}

export function displayDate(date: string) {
  const parsed = parseISO(date);
  if (!isValid(parsed)) return date;
  return format(parsed, "yyyy年M月d日", { locale: zhCN });
}

export function displayMonth(month: string) {
  const parsed = parseISO(`${month}-01`);
  if (!isValid(parsed)) return month;
  return format(parsed, "yyyy年M月", { locale: zhCN });
}

export function daysElapsedInMonth(month: string) {
  const now = new Date();
  const [year, monthIndex] = month.split("-").map(Number);
  const lastDay = new Date(year, monthIndex, 0).getDate();
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === monthIndex;
  return isCurrentMonth ? now.getDate() : lastDay;
}
