"use client";

import { Download, FileCheck2 } from "lucide-react";
import { useState } from "react";
import { downloadSocialTranscript } from "@/lib/akts-report-pdf";
import type { SocialTranscript } from "@/lib/social-transcript";

function formatHours(minutes: number) {
  return (minutes / 60).toLocaleString("tr-TR", { maximumFractionDigits: 1 });
}

export function AktsCreditReport({ studentName, transcript }: { studentName: string; transcript: SocialTranscript | null }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");

  async function downloadReport() {
    setDownloading(true);
    setDownloadMessage("");
    try {
      if (!transcript?.records.length) return;
      await downloadSocialTranscript(studentName, transcript);
      setDownloadMessage("PDF raporu indirildi.");
    } catch {
      setDownloadMessage("PDF raporu oluşturulamadı. Lütfen tekrar deneyin.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="credit-report profile-credit-report paper-card" aria-labelledby="akts-report-title">
      <div>
        <span className="feature-icon sage"><FileCheck2 aria-hidden="true" /></span>
        <p className="eyebrow">Sosyal transkript hazırlığı</p>
        <h2 id="akts-report-title">Doğrulanmış katılım kaydın</h2>
        <p>{transcript ? transcript.records.length
          ? `${studentName} için doğrulanan ${formatHours(transcript.totalMinutes)} saat, etkinlik ve organizatör bilgileriyle kayıt altına alındı.`
          : "Henüz doğrulanmış katılımın yok. Organizatör yoklamayı onayladığında kayıtların burada görünecek."
          : "Katılım kayıtları şu anda yüklenemiyor. Sayfayı yenileyip tekrar dene."}</p>
        <p>Bu belge platformdaki katılım kaydını gösterir; üniversitenin resmî sosyal transkript veya AKTS onayı yerine geçmez.</p>
      </div>
      <dl>
        <div><dt>Onaylı saat</dt><dd>{transcript ? formatHours(transcript.totalMinutes) : "—"}</dd></div>
        <div><dt>Doğrulama</dt><dd>{transcript?.completedEvents ?? "—"}</dd></div>
        <div><dt>Etkinlik</dt><dd>{transcript?.records.length ?? "—"}</dd></div>
      </dl>
      <div className="credit-report-download">
        <button className="primary-button" type="button" disabled={downloading || !transcript?.records.length} onClick={() => void downloadReport()}>
          <Download aria-hidden="true" size={17} /> {downloading ? "PDF hazırlanıyor…" : "PDF raporu indir"}
        </button>
        {downloadMessage && <span role="status">{downloadMessage}</span>}
      </div>
      {!!transcript?.records.length && <ul className="transcript-records" aria-label="Doğrulanmış etkinlikler">
        {transcript.records.map((record, index) => <li key={`${record.eventName}-${record.verifiedAt}-${index}`}>
          <span><strong>{record.eventName}</strong><small>{new Date(record.eventDate).toLocaleDateString("tr-TR")} · {record.verifiedBy} tarafından doğrulandı</small></span>
          <b>{formatHours(record.minutes)} saat</b>
        </li>)}
      </ul>}
    </section>
  );
}
