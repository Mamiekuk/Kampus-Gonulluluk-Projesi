"use client";

import { Download, FileCheck2 } from "lucide-react";
import { useState } from "react";
import { downloadAktsReport } from "@/lib/akts-report-pdf";

export function AktsCreditReport({ studentName }: { studentName: string }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");

  async function downloadReport() {
    setDownloading(true);
    setDownloadMessage("");
    try {
      await downloadAktsReport(studentName);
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
        <p className="eyebrow">Sosyal sorumluluk dersi</p>
        <h2 id="akts-report-title">AKTS kredi raporu hazır</h2>
        <p>{studentName} için onaylanan 32 saat; etkinlik, kazanım ve organizatör doğrulamalarıyla resmî rapora dönüştürüldü.</p>
      </div>
      <dl>
        <div><dt>Onaylı saat</dt><dd>32</dd></div>
        <div><dt>Önerilen kredi</dt><dd>2 AKTS</dd></div>
        <div><dt>Etkinlik</dt><dd>5</dd></div>
      </dl>
      <div className="credit-report-download">
        <button className="primary-button" type="button" disabled={downloading} onClick={() => void downloadReport()}>
          <Download aria-hidden="true" size={17} /> {downloading ? "PDF hazırlanıyor…" : "PDF raporu indir"}
        </button>
        {downloadMessage && <span role="status">{downloadMessage}</span>}
      </div>
    </section>
  );
}
