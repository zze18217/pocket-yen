"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const eventName = "pocket-yen-data";

function subscribe(callback: () => void) {
  window.addEventListener(eventName, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(eventName, callback);
    window.removeEventListener("storage", callback);
  };
}

export function readLocalData<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeLocalData<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(eventName));
}

export function useLocalData<T>(key: string, fallback: T) {
  const getSnapshot = useCallback(
    () => window.localStorage.getItem(key),
    [key],
  );
  const raw = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const value = useMemo<T>(() => {
    try {
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }, [raw, fallback]);
  const set = (updater: T | ((current: T) => T)) => {
    const current = readLocalData(key, fallback);
    writeLocalData(
      key,
      typeof updater === "function"
        ? (updater as (current: T) => T)(current)
        : updater,
    );
  };
  const isReady = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return { value, set, isReady };
}
