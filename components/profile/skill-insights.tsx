"use client";

import { BrainCircuit, CheckCircle2, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { requestAi, type SkillExtraction } from "@/lib/ai-client";

type SavedSkill = { beceri: string; kaynak_etkinlik: string };
type VerifiedEvent = { id: string; name: string; date: string };

export function SkillInsights() {
  const [skills, setSkills] = useState<SavedSkill[]>([]);
  const [events, setEvents] = useState<VerifiedEvent[]>([]);
  const [eventId, setEventId] = useState("");
  const [description, setDescription] = useState("");
  const [suggestion, setSuggestion] = useState<SkillExtraction | null>(null);
  const [busy, setBusy] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/profil/beceriler", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const result = await response.json() as {
          success: boolean; message?: string;
          data?: { skills: SavedSkill[]; events: VerifiedEvent[] };
        };
        if (!response.ok || !result.success) throw new Error(result.message || "Beceriler alınamadı.");
        setSkills(result.data?.skills ?? []);
        setEvents(result.data?.events ?? []);
        setEventId(result.data?.events?.[0]?.id ?? "");
      })
      .catch((cause) => {
        if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Beceriler alınamadı.");
      })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, []);

  async function infer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const selected = events.find((item) => item.id === eventId);
    if (!selected || description.trim().length < 20) return;
    setWorking(true); setError(""); setMessage(""); setSuggestion(null);
    try {
      const result = await requestAi<SkillExtraction>("skill_extract", {
        projectName: selected.name, description: description.trim(),
      });
      setSuggestion(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Beceri önerisi oluşturulamadı.");
    } finally {
      setWorking(false);
    }
  }

  async function save() {
    if (!suggestion || !eventId) return;
    setWorking(true); setError(""); setMessage("");
    try {
      const response = await fetch("/api/profil/beceriler", {
        method: "PUT", headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventId, skills: suggestion.skills }),
      });
      const result = await response.json() as { success: boolean; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message || "Beceriler kaydedilemedi.");
      const updated = await fetch("/api/profil/beceriler", { cache: "no-store" });
      const data = await updated.json() as { success: boolean; data?: { skills: SavedSkill[] } };
      if (updated.ok && data.success) setSkills(data.data?.skills ?? []);
      setSuggestion(null);
      setMessage("Beceri önerileri seçtiğin doğrulanmış etkinlikle ilişkilendirildi.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Beceriler kaydedilemedi.");
    } finally {
      setWorking(false);
    }
  }

  return <section className="skill-insights paper-card" aria-labelledby="skill-insights-title">
    <div className="skill-insights-heading">
      <span><BrainCircuit aria-hidden="true" /></span>
      <div><p className="eyebrow">Beceri önerileri</p><h2 id="skill-insights-title">Projelerinin sana kattıkları</h2>
        <p>Katılımı doğrulanmış etkinliklerde anlattığın deneyimden beceri önerisi oluştur.</p></div>
    </div>
    {busy ? <p role="status">Beceriler yükleniyor…</p> : <>
      {skills.length > 0 && <div className="skill-chip-list" aria-label="Kaydedilmiş beceri önerileri">
        {skills.map((item) => <span key={item.beceri} title={item.kaynak_etkinlik}>
          <CheckCircle2 aria-hidden="true" size={15} /> {item.beceri}</span>)}
      </div>}
      {!events.length ? <p>Henüz doğrulanmış katılım kaydın yok. SKS takvimi tek başına katılımı kanıtlamaz; bu alan otomatik beceri yazmaz.</p>
        : <form className="skill-insights-form" onSubmit={(event) => void infer(event)}>
          <label htmlFor="skill-event">Doğrulanmış etkinlik</label>
          <select id="skill-event" value={eventId} onChange={(event) => { setEventId(event.target.value); setSuggestion(null); }}>
            {events.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
          </select>
          <label htmlFor="skill-description">Bu etkinlikte neler yaptın?</label>
          <textarea id="skill-description" rows={4} minLength={20} maxLength={1200} required
            value={description} onChange={(event) => { setDescription(event.target.value); setSuggestion(null); }}
            placeholder="Üstlendiğin görevleri ve yaptığın çalışmayı kendi sözlerinle anlat." />
          <button className="secondary-button" type="submit" disabled={working || description.trim().length < 20}>
            <Sparkles aria-hidden="true" size={16} /> {working ? "İşleniyor…" : "Beceri öner"}</button>
        </form>}
      {suggestion && <div className="skill-suggestion" role="status">
        <p>{suggestion.summary}</p>
        <div className="skill-chip-list">{suggestion.skills.map((skill) => <span key={skill}>{skill}</span>)}</div>
        <p>Katılım kaydı doğrulanmıştır; beceriler anlattığın deneyime göre önerilir ve ayrıca kurum tarafından onaylanmış sayılmaz.</p>
        <button className="secondary-button" type="button" disabled={working || suggestion.skills.length < 2} onClick={() => void save()}>Önerileri kaydet</button>
      </div>}
    </>}
    {message && <p role="status">{message}</p>}
    {error && <p className="skill-error" role="alert">{error}</p>}
  </section>;
}
