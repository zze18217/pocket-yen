"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLocalData } from "@/hooks/useLocalData";
import {
  convertAmount,
  currencies,
  fetchRates,
  type Currency,
  type RateSnapshot,
} from "@/lib/currency";
import { locales, translate, type Language } from "@/lib/i18n";

const defaults = { language: "ja" as Language, currency: "JPY" as Currency };
const Context = createContext<{
  language: Language;
  currency: Currency;
  setLanguage: (language: Language) => void;
  setCurrency: (currency: Currency) => void;
  t: (key: string) => string;
  money: (value: number, currency?: string) => string;
  convert: (value: number, from: string, to?: string) => number | null;
  rates: RateSnapshot | null;
  ratesLoading: boolean;
  ratesError: boolean;
  refreshRates: () => Promise<void>;
} | null>(null);

export function PreferencesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { value: preferences, set } = useLocalData(
    "pocket-yen-preferences",
    defaults,
  );
  const {
    value: rates,
    set: setRates,
    isReady,
  } = useLocalData<RateSnapshot | null>("pocket-yen-rates", null);
  const [ratesLoading, setLoading] = useState(false);
  const [ratesError, setError] = useState(false);
  const requested = useRef(false);
  const language = ["ja", "zh", "en"].includes(preferences.language)
    ? preferences.language
    : "ja";
  const currency = currencies.includes(preferences.currency)
    ? preferences.currency
    : "JPY";
  const refreshRates = useCallback(async () => {
    if (requested.current) return;
    requested.current = true;
    setLoading(true);
    setError(false);
    try {
      setRates(await fetchRates());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      requested.current = false;
    }
    // The storage setter writes independently of render state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.lang = locales[language];
  }, [language]);
  useEffect(() => {
    if (!isReady) return;
    const check = () => {
      if (!rates || Date.now() >= rates.nextUpdateAt) void refreshRates();
    };
    check();
    const interval = window.setInterval(check, 3600000);
    window.addEventListener("online", check);
    return () => {
      clearInterval(interval);
      window.removeEventListener("online", check);
    };
  }, [isReady, rates, refreshRates]);

  return (
    <Context.Provider
      value={{
        language,
        currency,
        setLanguage: (language) => set((current) => ({ ...current, language })),
        setCurrency: (currency) => set((current) => ({ ...current, currency })),
        t: (key) => translate(key, language),
        money: (amount, code = currency) =>
          new Intl.NumberFormat(locales[language], {
            style: "currency",
            currency: code,
            currencyDisplay: "code",
          }).format(amount),
        convert: (amount, from, to = currency) =>
          convertAmount(amount, from, to, rates?.rates),
        rates,
        ratesLoading,
        ratesError,
        refreshRates,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function usePreferences() {
  const context = useContext(Context);
  if (!context) throw new Error("PreferencesProvider is missing");
  return context;
}
