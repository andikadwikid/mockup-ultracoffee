"use client";

import { useSyncExternalStore } from "react";

/**
 * A value kept in localStorage and shared by every component that uses it.
 * The server and the first browser render both see `initial`, so there is no
 * hydration mismatch.
 */
export function createLocalStore<T>(key: string, initial: T) {
  const listeners = new Set<() => void>();
  let value = initial;
  let isLoaded = false;

  function load() {
    try {
      const saved = window.localStorage.getItem(key);
      value = saved ? (JSON.parse(saved) as T) : initial;
    } catch {
      value = initial;
    }
    isLoaded = true;
  }

  function get() {
    if (!isLoaded) load();
    return value;
  }

  function set(update: (current: T) => T) {
    value = update(get());
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Private browsing or full storage: keep working from memory.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== key) return;
      load();
      listener();
    };
    listeners.add(listener);
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  }

  function useStore() {
    return useSyncExternalStore(subscribe, get, () => initial);
  }

  return { get, set, useStore };
}

const neverChanges = () => () => {};

/** False on the server and the first render, then true. */
export function useHydrated() {
  return useSyncExternalStore(neverChanges, () => true, () => false);
}

function everySecond(listener: () => void) {
  const id = window.setInterval(listener, 1000);
  return () => window.clearInterval(id);
}

/** The time in seconds, or null until the page runs in the browser. */
export function useNowSeconds() {
  return useSyncExternalStore<number | null>(
    everySecond,
    () => Math.floor(Date.now() / 1000),
    () => null,
  );
}
