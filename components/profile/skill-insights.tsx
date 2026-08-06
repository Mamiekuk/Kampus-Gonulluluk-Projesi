"use client";

import { BrainCircuit, CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { requestAi, type SkillExtraction } from "@/lib/ai-client";

const project = {
  name: "Kıyı Temizliği Dayanışma Günü",
  description: "Gönüllü ekibiyle görev paylaşımı yaptım, atıkları kategorilere ayırdım, zaman planına uydum ve gün sonunda ölçüm sonuçlarını ekip sunumunda paylaştım.",
};

export function SkillInsights() {
  const [skills, setSkills] = useState<string[]>([]);
  const [summary, setSummary] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  async function inferAndSave() {
    setBusy(true);
    setError("");
    try {
      const result = await requestAi<SkillExtraction>("skill_extract", {
        projectName: project.name,
        description: project.description,
      });
      const response = await fetch("/api/profil/beceriler", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ skills: result.skills, projectName: project.name }),
      });
      const saved = await response.json() as { success: boolean; message?: string };
      if (!response.ok || !saved.success) throw new Error(saved.message ?? "Beceriler kaydedilemedi.");
      setSkills(result.skills);
      setSummary(result.summary);
    } catch (inferenceError) {
      setError(inferenceError instanceof Error ? inferenceError.message : "Beceriler çıkarılamadı.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetch("/api/profil/beceriler")
        .then(async (response) => {
          const result = await response.json() as {
            success: boolean;
            data?: { skills: Array<{ beceri: string }> };
          };
          if (response.ok && result.success && result.data?.skills.length) {
            setSkills(result.data.skills.map((item) => item.beceri));
            setSummary("Tamamlanan projelerindeki doğrulanmış sorumluluklardan çıkarıldı.");
            setBusy(false);
            return;
          }
          await inferAndSave();
        })
        .catch(() => void inferAndSave());
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <section className="skill-insights paper-card" aria-labelledby="skill-insights-title">
      <div className="skill-insights-heading">
        <span><BrainCircuit aria-hidden="true" /></span>
        <div><p className="eyebrow">AI beceri çıkarımı</p><h2 id="skill-insights-title">Projelerinin sana kattıkları</h2><p>{project.name}</p></div>
      </div>
      {busy ? (
        <div className="skill-loading"><Sparkles aria-hidden="true" /> Qwen proje içeriğini değerlendiriyor…</div>
      ) : (
        <>
          <div className="skill-chip-list">{skills.map((skill) => <span key={skill}><CheckCircle2 aria-hidden="true" size={15} /> {skill}</span>)}</div>
          {summary && <p className="skill-summary">{summary}</p>}
          <button className="secondary-button" type="button" onClick={() => void inferAndSave()}><RefreshCw aria-hidden="true" size={16} /> Yeniden değerlendir</button>
        </>
      )}
      {error && <p className="skill-error" role="alert">{error}</p>}
    </section>
  );
}
