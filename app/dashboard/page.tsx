"use client";

import {
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  Plus,
  TrendingUp,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { ApplicationTable } from "@/components/dashboard/application-table";

export default function DashboardPage() {
  const [approved, setApproved] = useState(8);
  const [toast, setToast] = useState("");

  function handleStatus(message: string, localApprovedCount: number) {
    setApproved(7 + localApprovedCount);
    setToast(message);
    window.setTimeout(() => setToast(""), 4600);
  }

  return (
    <main>
      <SiteHeader />
      <div className="dashboard-shell">
        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">Organizatör paneli</p>
            <h1>Etkiyi birlikte yönet.</h1>
            <p>
              Etkinliklerini, gönüllü başvurularını ve kontenjan durumunu tek
              ekrandan takip et.
            </p>
          </div>
          <Link className="primary-button" href="/etkinlikler/yeni">
            <Plus aria-hidden="true" size={18} />
            Yeni etkinlik oluştur
          </Link>
        </section>

        <section className="metric-grid" aria-label="Organizatör özeti">
          <article className="metric-card paper-card">
            <span className="metric-icon blue">
              <CalendarRange aria-hidden="true" />
            </span>
            <p>Yayındaki etkinlik</p>
            <strong>4</strong>
            <span className="metric-trend">Bu ay +1</span>
          </article>
          <article className="metric-card paper-card">
            <span className="metric-icon coral">
              <UsersRound aria-hidden="true" />
            </span>
            <p>Toplam başvuru</p>
            <strong>38</strong>
            <span className="metric-trend">
              <TrendingUp aria-hidden="true" size={13} /> %18 artış
            </span>
          </article>
          <article className="metric-card paper-card">
            <span className="metric-icon sage">
              <UserRoundCheck aria-hidden="true" />
            </span>
            <p>Onaylanan gönüllü</p>
            <strong>{approved}</strong>
            <span className="metric-trend">12 açık kontenjan</span>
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
              <strong>{approved} / 12</strong>
            </div>
            <div className="capacity-large-track">
              <i style={{ width: `${Math.min(100, (approved / 12) * 100)}%` }} />
            </div>
            <span>{Math.max(0, 12 - approved)} kişilik yer kaldı</span>
          </div>
        </section>

        <section className="dashboard-applications">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Gönüllü başvuruları</p>
              <h2>Ekibini oluştur</h2>
            </div>
            <span className="live-label">
              <i />
              Yeni başvurular canlı gelir
            </span>
          </div>
          <ApplicationTable onStatusChange={handleStatus} />
        </section>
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
