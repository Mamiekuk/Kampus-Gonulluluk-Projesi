"use client";

import { ArrowRight, Bot, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { requestAi, type AssistantAnswer } from "@/lib/ai-client";
import { etkinlikler } from "@/lib/demo-data";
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
  const examples = examplesByLocale[locale];
  const [question, setQuestion] = useState<string>(examplesByLocale.tr[0]);
  const [answer, setAnswer] = useState<AssistantAnswer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setQuestion((current) => Object.values(examplesByLocale).flat().includes(current as never)
      ? examplesByLocale[locale][0]
      : current);
  }, [locale]);

  async function ask(event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await requestAi<AssistantAnswer>("assistant_chat", {
        question,
        events: etkinlikler.map((item) => ({
          slug: item.slug,
          name: item.ad,
          theme: item.tema,
          tags: item.etiketler,
          date: item.tarih,
          location: item.konum,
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
        <div className="assistant-examples">{examples.map((example) => <button type="button" key={example} onClick={() => setQuestion(example)}>{example}</button>)}</div>
        <form onSubmit={ask}><label htmlFor="assistant-question">Asistana sor</label><div><input id="assistant-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder="Örn. Cuma öğleden sonra çevre etkinliği arıyorum" /><button type="submit" disabled={busy}><Send aria-hidden="true" size={18} /><span>{busy ? "Düşünüyor…" : "Sor"}</span></button></div></form>
        {answer && <div className="assistant-answer" role="status"><span><Sparkles aria-hidden="true" /></span><div><p>{answer.answer}</p>{answer.suggestions.length > 0 && <div>{answer.suggestions.map((suggestion) => <Link href={`/etkinlikler/${suggestion.slug}`} key={suggestion.slug}><strong>{suggestion.name}</strong><small>{suggestion.reason}</small><ArrowRight aria-hidden="true" size={16} /></Link>)}</div>}</div></div>}
        {error && <p className="assistant-error" role="alert">{error}</p>}
      </div>
    </section>
  );
}
