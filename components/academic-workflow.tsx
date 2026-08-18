"use client";

import { CheckCircle2, Clock3, MessageSquareText, ShieldCheck } from "lucide-react";
import { useState } from "react";

const approvals = [
  { id: "A-248", title: "Yapay Zekâ ile İyilik Hackathonu", owner: "IEEE Öğrenci Kolu", unit: "Mühendislik Dekanlığı", budget: "18.500 ₺", status: "İncelemede" },
  { id: "A-245", title: "Kıyı Temizliği Dayanışma Günü", owner: "Sürdürülebilir Kampüs", unit: "Rektörlük", budget: "Bütçesiz", status: "Revizyon geldi" },
  { id: "A-239", title: "Çocuklar İçin Kodlama Atölyesi", owner: "Bilgisayar Topluluğu", unit: "Öğrenci Dekanlığı", budget: "4.200 ₺", status: "İncelemede" },
] as const;

export function AcademicWorkflow() {
  const [processed, setProcessed] = useState<Record<string, string>>({});

  return (
    <>
      <section className="academic-hero"><div><p className="eyebrow"><ShieldCheck aria-hidden="true" size={16} /> Akademik onay merkezi</p><h1>Resmî süreç, görünür etki.</h1><p>Bütçeli ve kurumsal etkinlikleri tek kuyrukta değerlendir; onaylanan gönüllülük saatlerini AKTS raporuna dönüştür.</p></div><div className="approval-summary paper-card"><span><Clock3 aria-hidden="true" /> Ortalama onay süresi</span><strong>1,8 gün</strong><small>Geçen aya göre %22 daha hızlı</small></div></section>
      <section className="approval-section"><div className="section-heading"><div><p className="eyebrow">Dekanlık / Rektörlük kuyruğu</p><h2>Yayın bekleyen etkinlikler</h2></div><span className="live-label"><i /> 3 yeni kayıt</span></div><div className="approval-list">{approvals.map((approval) => <article className="approval-card paper-card" key={approval.id}><span className="approval-id">{approval.id}</span><div><p>{approval.owner}</p><h3>{approval.title}</h3><span>{approval.unit} · {approval.budget}</span></div><div className="approval-status">{processed[approval.id] ? <strong className={processed[approval.id] === "Onaylandı" ? "approved" : "revision"}><CheckCircle2 aria-hidden="true" size={16} /> {processed[approval.id]}</strong> : <><button type="button" className="approve-button" onClick={() => setProcessed((current) => ({ ...current, [approval.id]: "Onaylandı" }))}><CheckCircle2 aria-hidden="true" size={15} /> Onayla</button><button type="button" className="reject-button" onClick={() => setProcessed((current) => ({ ...current, [approval.id]: "Revizyon istendi" }))}><MessageSquareText aria-hidden="true" size={15} /> Revizyon</button></>}</div></article>)}</div></section>
    </>
  );
}
