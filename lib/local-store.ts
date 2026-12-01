import { useSyncExternalStore } from "react";

/**
 * A small value kept in this browser's localStorage and shared by every
 * component and tab. `useValue` returns null until the browser value is
 * known (while prerendering), so pages can avoid flashing empty states.
 */
export function createLocalStore<T>(
  key: string,
  fallback: T,
  parse: (value: unknown) => T
) {
  const changeEvent = `${key}-change`;
  let cachedRaw: string | null = null;
  let cachedValue = fallback;

  function read(): T {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return cachedValue;
    }

    if (raw !== cachedRaw) {
      cachedRaw = raw;
      try {
        cachedValue = raw === null ? fallback : parse(JSON.parse(raw));
      } catch {
        cachedValue = fallback;
      }
    }

    return cachedValue;
  }

  function write(value: T) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      console.error(`Could not save ${key} in this browser.`);
    }
    window.dispatchEvent(new Event(changeEvent));
  }

  function subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(changeEvent, onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener(changeEvent, onChange);
    };
  }

  function useValue(): T | null {
    return useSyncExternalStore<T | null>(subscribe, read, () => null);
  }

  return { read, write, useValue };
}
