"use client";
import {
  useLocalData,
  readLocalData,
  writeLocalData,
} from "@/hooks/useLocalData";
import { paymentMethods, type Expense } from "@/lib/types";

const defaults: string[] = [...paymentMethods];
export function usePaymentMethods() {
  const {
    value: methods,
    set,
    isReady,
  } = useLocalData("pocket-yen-payment-methods", defaults);
  const replace = (from: string, to: string) => {
    const records = readLocalData<Expense[]>("pocket-yen-expenses", []);
    writeLocalData(
      "pocket-yen-expenses",
      records.map((item) =>
        item.paymentMethod === from ? { ...item, paymentMethod: to } : item,
      ),
    );
  };
  return {
    methods,
    isReady,
    add: (name: string) => set((current) => [...current, name]),
    rename: (old: string, name: string) => {
      replace(old, name);
      set((current) => current.map((item) => (item === old ? name : item)));
    },
    remove: (name: string) => {
      replace(name, "");
      set((current) => current.filter((item) => item !== name));
    },
  };
}
