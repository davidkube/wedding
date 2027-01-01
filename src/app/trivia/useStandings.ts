"use client";

import { useEffect, useState } from "react";
import { isState, type State } from "./game";

export class RequestError extends Error {
  constructor(message: string, public status: number) { super(message); }
}
export async function request(input?: Record<string, unknown>, host = false) {
  const response = await fetch("/api/trivia" + (host ? "?view=host" : ""), {
    cache: "no-store", signal: AbortSignal.timeout(25000),
    ...(input ? { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input) } : {}),
  }).catch(() => null);
  const data = response && await response.json().catch(() => null);
  if (!response?.ok || !data) throw new RequestError(data?.error || "Check your connection and try again.", response?.status || 0);
  return data;
}
export type Snapshot = State & { answers?: string[]; alternateKey?: Record<number, string> };

export function useStandings(mode: "host" | "guest" | "screen", active = true) {
  const [state, setState] = useState<Snapshot | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!active || locked) return;
    let stopped = false, pending = false;
    let timer: number;
    async function poll() {
      if (pending || document.hidden || stopped) return;
      window.clearTimeout(timer);
      pending = true;
      try {
        const next = await request(undefined, mode === "host");
        if (!isState(next)) throw Error("Unexpected leaderboard response.");
        if (!stopped) {
          setState(next);
          setError("");
        }
      } catch (err) {
        if (!stopped) {
          if (err instanceof RequestError && err.status === 401) {
            setLocked(true);
            setState(null);
          }
          setError(err instanceof Error ? err.message : "Couldn’t refresh scores.");
        }
      } finally {
        pending = false;
        if (!stopped && !document.hidden) timer = window.setTimeout(poll, mode === "screen" ? 1500 : mode === "host" ? 3500 : 8000);
      }
    }
    void poll();
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("online", poll);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", poll);
      window.removeEventListener("online", poll);
    };
  }, [active, mode, refresh, locked]);
  return { state, setState, error, locked, setLocked, retry: () => setRefresh(i => i + 1) };
}
