"use client";

import { CheckCircle2, MessageSquareHeart, Star } from "lucide-react";
import { FormEvent, useState } from "react";

function Rating({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <fieldset className="feedback-rating">
      <legend>{label}</legend>
      <div>
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            className={score <= value ? "is-active" : ""}
            type="button"
            key={score}
            aria-label={`${label}: ${score} yıldız`}
            aria-pressed={score === value}
            onClick={() => onChange(score)}
          >
            <Star aria-hidden="true" size={21} />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function EventFeedback() {
  const [organizationScore, setOrganizationScore] = useState(5);
  const [environmentScore, setEnvironmentScore] = useState(4);
  const [comment, setComment] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/degerlendirmeler", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          eventSlug: "kiyi-temizligi-dayanisma-gunu",
          eventName: "Kıyı Temizliği Dayanışma Günü",
          organizationScore,
          environmentScore,
          comment,
          anonymous,
        }),
      });
      const result = await response.json() as { success: boolean; message?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Değerlendirme kaydedilemedi.");
      }
      setMessage(result.message ?? "Değerlendirmeniz kaydedildi.");
      setComment("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Değerlendirme kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="feedback-card paper-card" aria-labelledby="feedback-title">
      <div className="feedback-card-heading">
        <span><MessageSquareHeart aria-hidden="true" /></span>
        <div>
          <p className="eyebrow">Tamamlanan etkinlik</p>
          <h2 id="feedback-title">Deneyimini değerlendir</h2>
          <p>Kıyı Temizliği Dayanışma Günü · Organizasyon ve ortam geri bildirimi</p>
        </div>
      </div>
      <form onSubmit={submit}>
        <div className="feedback-ratings">
          <Rating label="Organizasyon" value={organizationScore} onChange={setOrganizationScore} />
          <Rating label="Ortam ve erişilebilirlik" value={environmentScore} onChange={setEnvironmentScore} />
        </div>
        <label className="feedback-comment">
          Yorumun
          <textarea
            rows={4}
            value={comment}
            minLength={10}
            maxLength={1200}
            required
            placeholder="Nelerin iyi gittiğini ve nelerin geliştirilebileceğini paylaş…"
            onChange={(event) => setComment(event.target.value)}
          />
        </label>
        <div className="feedback-submit-row">
          <label className="anonymous-toggle">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(event) => setAnonymous(event.target.checked)}
            />
            <span>
              <strong>Anonim gönder</strong>
              <small>Organizatör adını görmez.</small>
            </span>
          </label>
          <button className="primary-button" type="submit" disabled={busy}>
            {busy ? "Kaydediliyor…" : "Değerlendirmeyi gönder"}
          </button>
        </div>
        {message && <p className="feedback-success" role="status"><CheckCircle2 aria-hidden="true" size={17} /> {message}</p>}
        {error && <p className="feedback-error" role="alert">{error}</p>}
      </form>
    </section>
  );
}
