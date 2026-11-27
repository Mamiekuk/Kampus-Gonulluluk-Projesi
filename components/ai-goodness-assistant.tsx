"use client";

import { ArrowRight, Bot, Send, Sparkles } from "lucide-react";
import { FormEvent, useState } from "react";
import { requestAi, type AssistantAnswer } from "@/lib/ai-client";
import { upcomingSksEvents, useSksEvents } from "@/lib/use-sks-events";
import { usePreferences } from "@/components/ui-preferences";

const examplesByLocale = {
  tr: [
    "Bu hafta sonu boşum, hayvanlarla ilgili ne yapabilirim?",
    "Teknolojiyle sosyal fayda üretmek istiyorum.",
    "Mühendislik Fakültesine yakın fırsat var mı?",
  ],
  en: [
    "I’m free this weekend; what can I do to help animals?",
    "I want to create social impact through technology.",
    "Are there opportunities near the Faculty of Engineering?",
  ],
} as const;

export function AiGoodnessAssistant() {
  const { locale } = usePreferences();
  const { events, loading, error: calendarError } = useSksEvents();
  const examples = examplesByLocale[locale];
  const [questionInput, setQuestionInput] = useState<{ preset: number } | { custom: string }>({ preset: 0 });
  const question = "preset" in questionInput ? examples[questionInput.preset] : questionInput.custom;
  const candidates = upcomingSksEvents(events, question);
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const candidateById = new Map(candidates.map((item) => [item.id, item]));

  async function ask(event?: FormEvent) {
    event?.preventDefault();
    if (!candidates.length) return;
    setBusy(true);
    setError("");
    try {
      const result = await requestAi<AssistantAnswer>("assistant_chat", {
        question,
        events: candidates.map((item) => ({
          slug: item.id,
          name: item.title,
          theme: item.type,
          tags: [item.club, item.type].filter(Boolean),
          date: item.day,
          location: item.place,
        })),
      });
      setAnswer(result);
    } catch (assistantError) {
      setError(assistantError instanceof Error ? assistantError.message : "Asistan yanıt veremedi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section-shell goodness-assistant" aria-labelledby="goodness-assistant-title">
      <div className="assistant-intro">
        <span><Bot aria-hidden="true" /></span>
        <div><p className="eyebrow">Kişiselleştirilmiş İyilik Asistanı</p><h2 id="goodness-assistant-title">Ne yapmak istediğini söyle.</h2><p>Zamanını, ilgi alanını veya bulunduğun yeri doğal dille yaz; Qwen sana uygun fırsatları bulsun.</p></div>
      </div>
      <div className="assistant-console paper-card">
        <div className="assistant-examples">{examples.map((example, index) => <button type="button" key={example} onClick={() => setQuestionInput({ preset: index })}>{example}</button>)}</div>
        <form onSubmit={ask}><label htmlFor="assistant-question">Asistana sor</label><div><input id="assistant-question" value={question} onChange={(event) => setQuestionInput({ custom: event.target.value })} placeholder="Örn. Cuma öğleden sonra çevre etkinliği arıyorum" /><button type="submit" disabled={busy || loading || !candidates.length}><Send aria-hidden="true" size={18} /><span>{busy ? "Düşünüyor…" : "Sor"}</span></button></div></form>
        {loading && <p role="status">SKS etkinlikleri yükleniyor…</p>}
        {calendarError && <p className="assistant-error" role="alert">{calendarError}</p>}
        {!loading && !candidates.length && !calendarError && <p>Yaklaşan SKS etkinliği bulunmuyor.</p>}
        {answer && <div className="assistant-answer" role="status"><span><Sparkles aria-hidden="true" /></span><div><p>{answer.answer}</p>{answer.suggestions.length > 0 && <div>{answer.suggestions.map((suggestion) => {
          const matched = candidateById.get(suggestion.slug);
          return matched ? <a href={matched.detailsUrl} target="_blank" rel="noopener noreferrer" key={suggestion.slug}><strong>{matched.title}</strong><small>{suggestion.reason}</small><ArrowRight aria-hidden="true" size={16} /></a> : null;
        })}</div>}</div></div>}
        {error && <p className="assistant-error" role="alert">{error}</p>}
      </div>
    </section>
  );
}
