"use client";

import { CheckCircle2, Mail, MessageCircleMore, Radio, Send, Smartphone } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { usePreferences } from "@/components/ui-preferences";

const announcementDefaults = {
  tr: {
    title: "Hackathon katılımcı bilgilendirmesi",
    message: "Etkinliğimiz 12 Ağustos saat 10.00'da Mühendislik Fakültesi girişinde başlayacaktır. Lütfen 15 dakika önce hazır olun.",
  },
  en: {
    title: "Hackathon participant information",
    message: "Our event will begin at 10:00 on August 12 at the Faculty of Engineering entrance. Please be ready 15 minutes early.",
  },
} as const;

export function BulkAnnouncement() {
  const { locale } = usePreferences();
  const [title, setTitle] = useState("Hackathon katılımcı bilgilendirmesi");
  const [message, setMessage] = useState("Etkinliğimiz 12 Ağustos saat 10.00'da Mühendislik Fakültesi girişinde başlayacaktır. Lütfen 15 dakika önce hazır olun.");
  const [whatsappLink, setWhatsappLink] = useState("");
  const [email, setEmail] = useState(true);
  const [sms, setSms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ message: string; emails: string[]; smsProviderRequired: boolean } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setTitle((current) => Object.values(announcementDefaults).some((item) => item.title === current)
      ? announcementDefaults[locale].title
      : current);
    setMessage((current) => Object.values(announcementDefaults).some((item) => item.message === current)
      ? announcementDefaults[locale].message
      : current);
  }, [locale]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/organizasyon/duyurular", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title,
          message,
          whatsappLink,
          channels: [email ? "EMAIL" : "", sms ? "SMS" : ""].filter(Boolean),
        }),
      });
      const payload = await response.json() as {
        success: boolean;
        message?: string;
        data?: { emails: string[]; smsProviderRequired: boolean };
      };
      if (!response.ok || !payload.success || !payload.data) {
        throw new Error(payload.message ?? "Duyuru gönderilemedi.");
      }
      setResult({
        message: payload.message ?? "Duyuru gönderildi.",
        emails: payload.data.emails,
        smsProviderRequired: payload.data.smsProviderRequired,
      });
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Duyuru gönderilemedi.");
    } finally {
      setBusy(false);
    }
  }

  const emailHref = result?.emails.length
    ? `mailto:?bcc=${encodeURIComponent(result.emails.join(","))}&subject=${encodeURIComponent(title)}&body=${encodeURIComponent(message + (whatsappLink ? `\n\nWhatsApp daveti: ${whatsappLink}` : ""))}`
    : "";

  return (
    <section className="bulk-announcement paper-card" aria-labelledby="bulk-title">
      <div className="bulk-announcement-heading">
        <span><Radio aria-hidden="true" /></span>
        <div>
          <p className="eyebrow">Toplu iletişim</p>
          <h2 id="bulk-title">Onaylı ekibe duyuru gönder</h2>
          <p>Site içi bildirim anında iletilir; e-posta taslağı ve WhatsApp daveti aynı ekrandan hazırlanır.</p>
        </div>
      </div>
      <form onSubmit={submit}>
        <label>Başlık<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
        <label>Mesaj<textarea rows={4} value={message} onChange={(event) => setMessage(event.target.value)} required /></label>
        <label>WhatsApp grup davet bağlantısı<input type="url" value={whatsappLink} placeholder="https://chat.whatsapp.com/…" onChange={(event) => setWhatsappLink(event.target.value)} /></label>
        <div className="announcement-channels">
          <span><MessageCircleMore aria-hidden="true" /> Site içi bildirim <strong>Daima açık</strong></span>
          <label><input type="checkbox" checked={email} onChange={(event) => setEmail(event.target.checked)} /><Mail aria-hidden="true" /> E-posta taslağı</label>
          <label><input type="checkbox" checked={sms} onChange={(event) => setSms(event.target.checked)} /><Smartphone aria-hidden="true" /> SMS</label>
        </div>
        <div className="bulk-submit-row">
          <p>SMS teslimatı için kurumun SMS sağlayıcısı bağlanmalıdır.</p>
          <button className="primary-button" type="submit" disabled={busy}><Send aria-hidden="true" size={17} /> {busy ? "Gönderiliyor…" : "Onaylı öğrencilere gönder"}</button>
        </div>
      </form>
      {error && <p className="bulk-error" role="alert">{error}</p>}
      {result && (
        <div className="bulk-result" role="status">
          <CheckCircle2 aria-hidden="true" size={18} />
          <p><strong>{result.message}</strong>{result.smsProviderRequired && <span> SMS kanalı sağlayıcı bağlantısı bekliyor.</span>}</p>
          {emailHref && <a className="secondary-button" href={emailHref}>E-posta uygulamasında aç</a>}
        </div>
      )}
    </section>
  );
}
