"use client";

import { useMemo, useSyncExternalStore } from "react";
import { edition } from "@/content/trivia";

const memory = new Map<string, string>();
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("trivia-save", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("trivia-save", update);
  };
}

// Keep drafts on the player's phone and sync presenter controls across tabs.
export function useSaved<T>(id: string, initial: T, valid: (v: unknown) => v is T) {
  const key = "pd-trivia-" + edition + "-" + id;
  function read() {
    if (memory.has(key)) return memory.get(key) ?? "";
    try {
      return localStorage.getItem(key) ?? "";
    } catch {
      return "";
    }
  }
  const raw = useSyncExternalStore(subscribe, read, () => "");
  const value = useMemo((): T => {
    try {
      const restored: unknown = raw ? JSON.parse(raw) : null;
      return valid(restored) ? restored : initial;
    } catch {
      return initial;
    }
  }, [raw, initial, valid]);
  function save(next: T) {
    const serialised = JSON.stringify(next);
    try {
      localStorage.setItem(key, serialised);
      memory.delete(key);
    } catch {
      memory.set(key, serialised);
    }
    window.dispatchEvent(new Event("trivia-save"));
  }
  return [value, save, memory.has(key)] as const;
}
