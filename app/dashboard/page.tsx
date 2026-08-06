"use client";

import {
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  Plus,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import {
  ApplicationTable,
  type ApplicationSummary,
} from "@/components/dashboard/application-table";
import { SiteHeader } from "@/components/site-header";
import { BulkAnnouncement } from "@/components/dashboard/bulk-announcement";

const emptySummary: ApplicationSummary = {
  total: 0,
  approved: 0,
  waiting: 0,
  waitlist: 0,
  hoursApproved: 0,
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(emptySummary);
  const [toast, setToast] = useState("");

  const handleSummary = useCallback((next: ApplicationSummary) => {
    setSummary(next);
  }, []);

  const handleMessage = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 4600);
  }, []);

  return (
    <main>
      <SiteHeader />
      <div className="dashboard-shell">
        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">Kulüp &amp; STK yönetim paneli</p>
            <h1>Etkiyi birlikte yönet.</h1>
            <p>
              Başvuruları değerlendir, yoklamayı tamamla ve gönüllülük
              saatlerini tek ekrandan doğrula.
            </p>
          </div>
          <Link className="primary-button" href="/etkinlikler/yeni">
            <Plus aria-hidden="true" size={18} />
            Yeni etkinlik oluştur
          </Link>
        </section>

        <nav className="dashboard-quick-nav" aria-label="Hızlı erişim">
          <a href="#ozet">
            <CalendarRange aria-hidden="true" size={18} /> Özet
          </a>
          <a href="#basvurular">
            <UsersRound aria-hidden="true" size={18} /> Başvurular
          </a>
          <a href="#yoklama">
            <ClipboardCheck aria-hidden="true" size={18} /> Yoklama &amp; saat
          </a>
          <Link href="/etkinlikler/yeni">
            <Plus aria-hidden="true" size={18} /> Etkinlik oluştur
          </Link>
        </nav>

        <section id="ozet" className="metric-grid" aria-label="Organizatör özeti">
          <article className="metric-card paper-card">
            <span className="metric-icon blue">
              <UsersRound aria-hidden="true" />
            </span>
            <p>Toplam başvuru</p>
            <strong>{summary.total}</strong>
            <span className="metric-trend">{summary.waiting} başvuru bekliyor</span>
          </article>
          <article className="metric-card paper-card">
            <span className="metric-icon sage">
              <UserRoundCheck aria-hidden="true" />
            </span>
            <p>Onaylanan gönüllü</p>
            <strong>{summary.approved}</strong>
            <span className="metric-trend">{summary.waitlist} kişi yedekte</span>
          </article>
          <article className="metric-card paper-card">
            <span className="metric-icon coral">
              <Clock3 aria-hidden="true" />
            </span>
            <p>Doğrulanan saat</p>
            <strong>{summary.hoursApproved.toLocaleString("tr-TR")}</strong>
            <span className="metric-trend">Tek tıkla güncellenir</span>
          </article>
        </section>

        <section className="dashboard-event paper-card">
          <div className="dashboard-event-head">
            <div className="event-selector-art">
              <span>12</span>
              <small>Ağu</small>
            </div>
            <div>
              <p className="eyebrow">Seçili etkinlik</p>
              <h2>Yapay Zekâ ile İyilik Hackathonu</h2>
              <span>12 Ağustos 2026 · Mühendislik Fakültesi</span>
            </div>
            <button type="button" aria-label="Başka etkinlik seç">
              Başka etkinlik
              <ChevronDown aria-hidden="true" size={17} />
            </button>
          </div>
          <div className="event-occupancy">
            <div>
              <span>Gönüllü doluluğu</span>
              <strong>{summary.approved} / 12</strong>
            </div>
            <div className="capacity-large-track">
              <i
                style={{
                  width: `${Math.min(100, (summary.approved / 12) * 100)}%`,
                }}
              />
            </div>
            <span>{Math.max(0, 12 - summary.approved)} kişilik yer kaldı</span>
          </div>
        </section>

        <section id="basvurular" className="dashboard-applications">
          <span id="yoklama" className="section-anchor" aria-hidden="true" />
          <div className="section-heading">
            <div>
              <p className="eyebrow">Başvuru yönetimi &amp; yoklama</p>
              <h2>Ekibini oluştur.</h2>
              <p className="dashboard-section-copy">
                Durumu Beklemede, Onaylandı veya Yedek olarak güncelle. Etkinlik
                bitince onaylı gönüllülerin katılım saatlerini doğrula.
              </p>
            </div>
            <span className="live-label">
              <i />
              Başvurular canlı güncellenir
            </span>
          </div>
          <ApplicationTable
            onSummaryChange={handleSummary}
            onMessage={handleMessage}
          />
        </section>

        <BulkAnnouncement />
      </div>

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 aria-hidden="true" size={19} />
          {toast}
        </div>
      )}
    </main>
  );
}
