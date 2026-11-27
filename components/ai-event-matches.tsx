"use client";

import { ArrowRight, BrainCircuit, MapPin, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { requestAi, type EventMatch } from "@/lib/ai-client";
import { usePreferences } from "@/components/ui-preferences";
import { upcomingSksEvents, useSksEvents } from "@/lib/use-sks-events";

export function AiEventMatches() {
  const { locale } = usePreferences();
  const en = locale === "en";
  const { events, loading, error: calendarError } = useSksEvents();
  const candidates = upcomingSksEvents(events, "teknoloji eğitim sosyal sorumluluk");
  const [matches, setMatches] = useState<Record<string, { score: number; reason: string }>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ranked = [...candidates].sort((first, second) =>
    (matches[second.id]?.score ?? -1) - (matches[first.id]?.score ?? -1));

  async function refreshMatches() {
    if (!candidates.length) return;
    setBusy(true);
    setError("");
    try {
      const result = await requestAi<{ matches: EventMatch[] }>("event_match", {
        profile: "Örnek öğrenci profili: teknoloji, eğitim ve sosyal sorumlulukla ilgileniyor.",
        events: candidates.map((event) => ({
          slug: event.id, name: event.title, theme: event.type,
          tags: [event.club, event.type].filter(Boolean), date: event.day, location: event.place,
        })),
      });
      setMatches(Object.fromEntries(result.matches.map((match) => [match.slug, {
        score: match.score, reason: match.reason,
      }])));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Etkinlikler eşleştirilemedi.");
    } finally {
      setBusy(false);
    }
  }

  return <section className="section-shell ai-match-section" id="akilli-oneriler" aria-labelledby="ai-match-title">
    <div className="ai-match-heading">
      <span className="feature-icon coral"><BrainCircuit aria-hidden="true" /></span>
      <div><p className="eyebrow">{en ? "Try smart matching" : "Akıllı eşleştirmeyi dene"}</p>
        <h2 id="ai-match-title">{en ? "Event suggestions" : "Etkinlik önerileri"}</h2>
        <p>{en ? "Current SKS events with a sample student profile." : "Güncel SKS etkinliklerini örnek öğrenci profiliyle eşleştir."}</p></div>
      <div className="ai-match-actions"><button className="secondary-button" type="button" disabled={busy || !candidates.length} onClick={() => void refreshMatches()}>
        <RefreshCw className={busy ? "is-spinning" : ""} aria-hidden="true" size={16} />
        {busy ? "Qwen eşleştiriyor…" : en ? "Match events" : "AI ile eşleştir"}</button>
        <Link className="text-link" href="/etkinlikler">{en ? "All events" : "Tüm etkinlikler"}<ArrowRight aria-hidden="true" size={18} /></Link></div>
    </div>
    {loading && <p role="status">SKS etkinlikleri yükleniyor…</p>}
    {(error || calendarError) && <p className="ai-match-error" role="alert">{error || calendarError}</p>}
    {!loading && !candidates.length && !calendarError && <p>Yaklaşan SKS etkinliği bulunmuyor.</p>}
    <div className="match-grid">{ranked.slice(0, 3).map((event) => <a className="match-card paper-card" href={event.detailsUrl}
      target="_blank" rel="noopener noreferrer" key={event.id}>
      <span className="match-score">{matches[event.id] ? `%${matches[event.id].score} eşleşme` : "SKS etkinliği"}</span>
      <p>{matches[event.id]?.reason ?? event.club}</p><h3>{event.title}</h3>
      <span><MapPin aria-hidden="true" size={15} />{event.place || event.club}</span></a>)}</div>
  </section>;
}
