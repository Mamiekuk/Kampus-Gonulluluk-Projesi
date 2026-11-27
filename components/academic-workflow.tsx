"use client";

import { Clock3, ShieldCheck } from "lucide-react";

const approvals = [
  { id: "A-248", title: "Yapay Zekâ ile İyilik Hackathonu", owner: "IEEE Öğrenci Kolu", unit: "Mühendislik Dekanlığı", budget: "18.500 ₺", status: "İncelemede" },
  { id: "A-245", title: "Kıyı Temizliği Dayanışma Günü", owner: "Sürdürülebilir Kampüs", unit: "Rektörlük", budget: "Bütçesiz", status: "Revizyon geldi" },
  { id: "A-239", title: "Çocuklar İçin Kodlama Atölyesi", owner: "Bilgisayar Topluluğu", unit: "Öğrenci Dekanlığı", budget: "4.200 ₺", status: "İncelemede" },
] as const;

export function AcademicWorkflow() {
  return (
    <>
      <section className="academic-hero"><div><p className="eyebrow"><ShieldCheck aria-hidden="true" size={16} /> Akademik süreç örneği</p><h1>Resmî süreç, görünür etki.</h1><p>Bu ekran, akademik onay iş akışının tasarım örneğidir. Üniversitenin onay ve AKTS sistemlerine bağlantı henüz kurulmadı.</p></div><div className="approval-summary paper-card"><span><Clock3 aria-hidden="true" /> Entegrasyon durumu</span><strong>Bekliyor</strong><small>Bu ekrandaki kayıtlar ve tutarlar örnektir.</small></div></section>
      <section className="approval-section"><div className="section-heading"><div><p className="eyebrow">Örnek akademik kuyruk</p><h2>Örnek etkinlik kayıtları</h2></div><span className="live-label">Tanıtım verisi</span></div><div className="approval-list">{approvals.map((approval) => <article className="approval-card paper-card" key={approval.id}><span className="approval-id">{approval.id}</span><div><p>{approval.owner}</p><h3>{approval.title}</h3><span>{approval.unit} · {approval.budget}</span></div><div className="approval-status"><strong>Örnek durum: {approval.status}</strong></div></article>)}</div></section>
    </>
  );
}
