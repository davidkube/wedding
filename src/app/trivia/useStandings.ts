"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { isRows, type Row } from "./game";

type Submission = { playerId: string; name: string; answers: string[] };

export async function requestStandings(submission?: Submission): Promise<Row[]> {
  const response = await fetch("/api/trivia", {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
    ...(submission ? {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(submission),
    } : {}),
  }).catch(() => null);

  const data = response && await response.json().catch(() => null);
  if (!response?.ok || !isRows(data?.rows)) {
    throw Error(typeof data?.error === "string"
      ? data.error
      : "Couldn’t reach the leaderboard. Check your connection and try again.");
  }
  return data.rows;
}

// Keep the last good snapshot during network issues. Only one poll can be in flight.
export function useStandings(active: boolean, publish?: (rows: Row[]) => void) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const sync = useEffectEvent((next: Row[]) => publish?.(next));

  useEffect(() => {
    if (!active) return;
    let stopped = false;
    let pending = false;
    let timer: number;
    async function poll() {
      if (pending || document.hidden) return;
      window.clearTimeout(timer);
      pending = true;
      try {
        const next = await requestStandings();
        if (!stopped) {
          setRows(next);
          setError("");
          sync(next);
        }
      } catch (err) {
        if (!stopped) setError(err instanceof Error ? err.message : "Couldn’t refresh scores.");
      } finally {
        pending = false;
        if (!stopped && !document.hidden) timer = window.setTimeout(poll, 8000);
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
  }, [active, refresh]);

  return { rows, error, setRows, retry: () => setRefresh(i => i + 1) };
}
