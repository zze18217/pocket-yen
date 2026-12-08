export const currencies = [
  "JPY",
  "CNY",
  "USD",
  "EUR",
  "GBP",
  "HKD",
  "TWD",
  "KRW",
  "SGD",
  "AUD",
  "CAD",
  "CHF",
  "THB",
  "INR",
] as const;
export type Currency = (typeof currencies)[number];
export type RateSnapshot = {
  rates: Record<string, number>;
  updatedAt: number;
  nextUpdateAt: number;
  fetchedAt: number;
};

export function currencyDecimals(currency: string) {
  return (
    new Intl.NumberFormat("en", {
      style: "currency",
      currency,
    }).resolvedOptions().maximumFractionDigits ?? 2
  );
}

export function roundAmount(amount: number, currency = "JPY") {
  const factor = 10 ** currencyDecimals(currency);
  return Math.round((amount + Number.EPSILON) * factor) / factor;
}

export function convertAmount(
  amount: number,
  from: string,
  to: string,
  rates?: Record<string, number>,
) {
  if (from === to) return amount;
  if (
    !rates ||
    !Number.isFinite(rates[from]) ||
    rates[from] <= 0 ||
    !Number.isFinite(rates[to]) ||
    rates[to] <= 0
  )
    return null;
  return (amount / rates[from]) * rates[to];
}

export async function fetchRates(): Promise<RateSnapshot> {
  const response = await fetch("https://open.er-api.com/v6/latest/USD", {
    signal: AbortSignal.timeout(12000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Exchange rate request failed");
  const data = await response.json();
  if (
    data.result !== "success" ||
    data.base_code !== "USD" ||
    !Number.isFinite(data.time_last_update_unix) ||
    !Number.isFinite(data.time_next_update_unix) ||
    !data.rates ||
    currencies.some(
      (code) => !Number.isFinite(data.rates[code]) || data.rates[code] <= 0,
    )
  )
    throw new Error("Invalid exchange rates");
  return {
    rates: data.rates,
    updatedAt: data.time_last_update_unix * 1000,
    nextUpdateAt: data.time_next_update_unix * 1000,
    fetchedAt: Date.now(),
  };
}
