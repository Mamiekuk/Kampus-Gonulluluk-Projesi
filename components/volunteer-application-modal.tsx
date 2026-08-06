"use client";

import { CheckCircle2, Send, WandSparkles, X } from "lucide-react";
import { FormEvent, useEffect, useRef, useState } from "react";
import { requestAi, type MotivationRewrite } from "@/lib/ai-client";

export function VolunteerApplicationModal({
  eventSlug,
  eventName,
  applicantName,
  applicantEmail,
}: {
  eventSlug: string;
  eventName: string;
  applicantName: string;
  applicantEmail: string;
}) {
  const [open, setOpen] = useState(false);
  const [motivation, setMotivation] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState(false);
  const [aiAdvice, setAiAdvice] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => textareaRef.current?.focus(), 50);
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onEscape);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (motivation.trim().length < 30) {
      setError("Motivasyon notunuz en az 30 karakter olmalıdır.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/basvurular", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ eventSlug, eventName, motivation }),
      });
      const result = (await response.json()) as {
        success: boolean;
        message?: string;
      };
      if (!response.ok || !result.success) {
        throw new Error(result.message ?? "Başvuru kaydedilemedi.");
      }
      setSubmitted(true);
      setToast(true);
      window.setTimeout(() => setToast(false), 4200);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Başvuru kaydedilemedi. Lütfen yeniden deneyin.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function close() {
    setOpen(false);
    if (submitted) {
      setSubmitted(false);
      setMotivation("");
    }
  }

  async function improveMotivation() {
    const clean = motivation.trim();
    if (clean.length < 15) {
      setAiAdvice("Önce neden katılmak istediğini bir veya iki cümleyle yaz; ardından birlikte güçlendirelim.");
      return;
    }
    setAiBusy(true);
    setAiAdvice("");
    try {
      const result = await requestAi<MotivationRewrite>("motivation_rewrite", {
        eventName,
        motivation: clean,
      });
      setMotivation(result.text);
      setAiAdvice(`${result.advice} Son hâli göndermeden önce kendi sesinle gözden geçir.`);
      setError("");
    } catch (requestError) {
      setAiAdvice(requestError instanceof Error ? requestError.message : "Metin geliştirilemedi.");
    } finally {
      setAiBusy(false);
    }
  }

  return (
    <>
      <button className="primary-button volunteer-button" onClick={() => setOpen(true)}>
        Gönüllü Ol
        <Send aria-hidden="true" size={18} />
      </button>

      {open && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <section
            className="application-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-title"
          >
            <button
              className="modal-close"
              type="button"
              aria-label="Başvuru penceresini kapat"
              onClick={close}
            >
              <X aria-hidden="true" size={20} />
            </button>

            {submitted ? (
              <div className="success-state">
                <span>
                  <CheckCircle2 aria-hidden="true" size={33} />
                </span>
                <p className="eyebrow">Başvuru alındı</p>
                <h2 id="application-title">
                  Harika, {applicantName.split(" ")[0] || "gönüllü"}!
                </h2>
                <p>
                  Başvurun organizatöre iletildi. Durumunu profilindeki
                  “Başvurularım” bölümünden canlı takip edebilirsin.
                </p>
                <div className="status-pill pending">Değerlendirmede</div>
                <button className="secondary-button" type="button" onClick={close}>
                  Tamam
                </button>
              </div>
            ) : (
              <>
                <p className="eyebrow">Gönüllü başvurusu</p>
                <h2 id="application-title">{eventName}</h2>
                <p className="modal-intro">
                  Temel bilgileriniz öğrenci profilinizden otomatik alınır.
                </p>
                <dl className="application-profile">
                  <div>
                    <dt>Ad soyad</dt>
                    <dd>{applicantName}</dd>
                  </div>
                  <div>
                    <dt>Bölüm</dt>
                    <dd>Bölüm bilgisi bekleniyor</dd>
                  </div>
                  <div>
                    <dt>E-posta</dt>
                    <dd>{applicantEmail}</dd>
                  </div>
                </dl>
                <form onSubmit={submit}>
                  <label className="field-label" htmlFor="motivation">
                    Motivasyon notun
                    <span>Organizatörle neden katılmak istediğini paylaş.</span>
                  </label>
                  <textarea
                    id="motivation"
                    ref={textareaRef}
                    rows={5}
                    value={motivation}
                    aria-describedby={error ? "motivation-error" : undefined}
                    aria-invalid={Boolean(error)}
                    placeholder="Bu etkinliğe katkı sunmak istiyorum çünkü…"
                    onChange={(event) => {
                      setMotivation(event.target.value);
                      if (error) setError("");
                    }}
                  />
                  <div className="field-counter">
                    <span id="motivation-error" className="field-error">
                      {error}
                    </span>
                    <span>{motivation.trim().length} karakter</span>
                  </div>
                  <div className="ai-writer-box">
                    <div>
                      <WandSparkles aria-hidden="true" size={18} />
                      <span><strong>AI Motivasyon Yazarı</strong><small>Metnini senin yerine karar vermeden güçlendirir.</small></span>
                    </div>
                    <button type="button" disabled={aiBusy} onClick={() => void improveMotivation()}>{aiBusy ? "Qwen düzenliyor…" : "Metnimi geliştir"}</button>
                    {aiAdvice && <p role="status">{aiAdvice}</p>}
                  </div>
                  <button
                    className="primary-button modal-submit"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? "Başvuru kaydediliyor…" : "Başvuruyu gönder"}
                    <Send aria-hidden="true" size={17} />
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 aria-hidden="true" size={19} />
          Başvurun başarıyla gönderildi.
        </div>
      )}
    </>
  );
}
