"use client";

import { CheckCircle2, Clock3, Download, FileCheck2, MessageSquareText, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { downloadAktsReport } from "@/lib/akts-report-pdf";

const approvals = [
  { id: "A-248", title: "Yapay Zekâ ile İyilik Hackathonu", owner: "IEEE Öğrenci Kolu", unit: "Mühendislik Dekanlığı", budget: "18.500 ₺", status: "İncelemede" },
  { id: "A-245", title: "Kıyı Temizliği Dayanışma Günü", owner: "Sürdürülebilir Kampüs", unit: "Rektörlük", budget: "Bütçesiz", status: "Revizyon geldi" },
  { id: "A-239", title: "Çocuklar İçin Kodlama Atölyesi", owner: "Bilgisayar Topluluğu", unit: "Öğrenci Dekanlığı", budget: "4.200 ₺", status: "İncelemede" },
] as const;

export function AcademicWorkflow() {
  const [processed, setProcessed] = useState<Record<string, string>>({});
  const [downloading, setDownloading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");

  async function downloadReport() {
    setDownloading(true);
    setDownloadMessage("");
    try {
      await downloadAktsReport();
      setDownloadMessage("PDF raporu indirildi.");
    } catch {
      setDownloadMessage("PDF raporu oluşturulamadı. Lütfen tekrar deneyin.");
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <section className="academic-hero"><div><p className="eyebrow"><ShieldCheck aria-hidden="true" size={16} /> Akademik onay merkezi</p><h1>Resmî süreç, görünür etki.</h1><p>Bütçeli ve kurumsal etkinlikleri tek kuyrukta değerlendir; onaylanan gönüllülük saatlerini AKTS raporuna dönüştür.</p></div><div className="approval-summary paper-card"><span><Clock3 aria-hidden="true" /> Ortalama onay süresi</span><strong>1,8 gün</strong><small>Geçen aya göre %22 daha hızlı</small></div></section>
      <section className="approval-section"><div className="section-heading"><div><p className="eyebrow">Dekanlık / Rektörlük kuyruğu</p><h2>Yayın bekleyen etkinlikler</h2></div><span className="live-label"><i /> 3 yeni kayıt</span></div><div className="approval-list">{approvals.map((approval) => <article className="approval-card paper-card" key={approval.id}><span className="approval-id">{approval.id}</span><div><p>{approval.owner}</p><h3>{approval.title}</h3><span>{approval.unit} · {approval.budget}</span></div><div className="approval-status">{processed[approval.id] ? <strong className={processed[approval.id] === "Onaylandı" ? "approved" : "revision"}><CheckCircle2 aria-hidden="true" size={16} /> {processed[approval.id]}</strong> : <><button type="button" className="approve-button" onClick={() => setProcessed((current) => ({ ...current, [approval.id]: "Onaylandı" }))}><CheckCircle2 aria-hidden="true" size={15} /> Onayla</button><button type="button" className="reject-button" onClick={() => setProcessed((current) => ({ ...current, [approval.id]: "Revizyon istendi" }))}><MessageSquareText aria-hidden="true" size={15} /> Revizyon</button></>}</div></article>)}</div></section>
      <section className="credit-report paper-card"><div><span className="feature-icon sage"><FileCheck2 aria-hidden="true" /></span><p className="eyebrow">Sosyal sorumluluk dersi</p><h2>AKTS kredi raporu hazır</h2><p>Elif Yılmaz’ın onaylı 32 saati; etkinlik, kazanım ve organizatör doğrulamalarıyla resmî rapora dönüştürüldü.</p></div><dl><div><dt>Onaylı saat</dt><dd>32</dd></div><div><dt>Önerilen kredi</dt><dd>2 AKTS</dd></div><div><dt>Etkinlik</dt><dd>5</dd></div></dl><div className="credit-report-download"><button className="primary-button" type="button" disabled={downloading} onClick={() => void downloadReport()}><Download aria-hidden="true" size={17} /> {downloading ? "PDF hazırlanıyor…" : "PDF raporu indir"}</button>{downloadMessage && <span role="status">{downloadMessage}</span>}</div></section>
    </>
  );
}
