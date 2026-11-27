"use client";

import { useEffect, useState } from "react";
import { selectSksCandidates, SKS_REFRESH_MS, type SksEvent } from "@/lib/sks-calendar";

export function useSksEvents() {
  const [events, setEvents] = useState<SksEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/sks-takvim", { cache: "no-store" });
        const result = await response.json() as { success: boolean; data?: SksEvent[]; message?: string };
        if (!response.ok || !result.success) throw new Error(result.message || "SKS takvimi alınamadı.");
        if (active) { setEvents(result.data ?? []); setError(""); }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "SKS takvimi alınamadı.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    const timer = window.setInterval(() => void load(), SKS_REFRESH_MS);
    return () => { active = false; window.clearInterval(timer); };
  }, []);
  return { events, loading, error };
}

export function upcomingSksEvents(events: SksEvent[], query = "", limit = 10) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return selectSksCandidates(events, today, query, limit);
}
