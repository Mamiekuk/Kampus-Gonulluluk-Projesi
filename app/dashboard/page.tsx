"use client";

import {
  CalendarRange,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  UserRoundCheck,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ApplicationTable,
  type ApplicationSummary,
  type ManagedEvent,
} from "@/components/dashboard/application-table";
import { SiteHeader } from "@/components/site-header";
import { BulkAnnouncement } from "@/components/dashboard/bulk-announcement";
import { SignOutButton } from "@/components/sign-out-button";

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
  const [testRole, setTestRole] = useState<string | null>(null);
  const [events, setEvents] = useState<ManagedEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ManagedEvent | null>(null);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [eventMenuOpen, setEventMenuOpen] = useState(false);

  useEffect(() => {
    void fetch("/api/hesap/ben", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((account: { role?: string } | null) => setTestRole(account?.role ?? null))
      .catch(() => setTestRole(null));
  }, []);

  const handleSummary = useCallback((next: ApplicationSummary) => {
    setSummary(next);
  }, []);

  const handleMessage = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 4600);
  }, []);

  const handleEventData = useCallback((event: ManagedEvent | null, available: ManagedEvent[]) => {
    setSelectedEvent(event);
    setEvents(available);
  }, []);

  const eventDate = selectedEvent ? new Date(selectedEvent.startsAt) : null;
  const validDate = eventDate && !Number.isNaN(eventDate.getTime());
  const capacity = selectedEvent?.capacity ?? 0;
  const eventDay = validDate ? new Intl.DateTimeFormat("tr-TR", { day: "numeric", timeZone: "Europe/Istanbul" }).format(eventDate) : "–";
  const eventMonth = validDate ? new Intl.DateTimeFormat("tr-TR", { month: "short", timeZone: "Europe/Istanbul" }).format(eventDate) : "";
  const eventFullDate = validDate ? new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" }).format(eventDate) : "Tarih belirtilmedi";

  return (
    <main>
      <SiteHeader />
      <div className="dashboard-shell">
        <section className="dashboard-heading">
          <div>
            <p className="eyebrow">Kulüp &amp; STK yönetim paneli</p>
            <h1>Etkiyi birlikte yönet.</h1>
            {testRole === "SUPER_ADMIN" && <p role="status">Süper admin test hesabı · Yalnızca test kayıtları</p>}
            <p>
              Bu panel önceki platform başvurularını ve test kayıtlarını gösterir.
              Yeni öğrenci başvuruları ayrı Topluluk Yönetim Sistemi üzerinden yürütülür;
              bu sisteme bağlantı olmadığı için burada görünmez.
            </p>
          </div>
          <div className="dashboard-heading-actions">
            {testRole === "SUPER_ADMIN" && <Link className="secondary-button" href="/test-yonetim">Süper admin paneli</Link>}
            <SignOutButton />
          </div>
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
              <span>{eventDay}</span>
              <small>{eventMonth}</small>
            </div>
            <div>
              <p className="eyebrow">Seçili etkinlik</p>
              <h2>{selectedEvent?.name ?? (events.length ? "Etkinlik yükleniyor…" : "Henüz etkinliğin yok")}</h2>
              <span>{eventFullDate}{selectedEvent?.location ? ` · ${selectedEvent.location}` : ""}</span>
            </div>
            <div className="dashboard-event-picker">
              <button type="button" aria-expanded={eventMenuOpen} aria-controls="dashboard-event-options" disabled={!events.length} onClick={() => setEventMenuOpen((open) => !open)}>
                Başka etkinlik
                <ChevronDown aria-hidden="true" size={17} />
              </button>
              {eventMenuOpen && <div id="dashboard-event-options" className="dashboard-event-options" role="group" aria-label="Etkinliklerim">
                {events.length <= 1 && <p>Başka etkinlik bulunmuyor.</p>}
                {events.filter((event) => event.id !== selectedEvent?.id).map((event) => <button key={event.id} type="button" onClick={() => {
                  setSelectedEventId(event.id);
                  setSelectedEvent(event);
                  setSummary(emptySummary);
                  setEventMenuOpen(false);
                }}>{event.name}</button>)}
              </div>}
            </div>
          </div>
          <div className="event-occupancy">
            <div>
              <span>Gönüllü doluluğu</span>
              <strong>{summary.approved} / {capacity}</strong>
            </div>
            <div className="capacity-large-track">
              <i
                style={{
                  width: `${capacity > 0 ? Math.min(100, (summary.approved / capacity) * 100) : 0}%`,
                }}
              />
            </div>
            <span>{Math.max(0, capacity - summary.approved)} kişilik yer kaldı</span>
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
            onEventData={handleEventData}
            selectedEventId={selectedEventId}
          />
        </section>

        <BulkAnnouncement key={selectedEvent?.id ?? ""} selectedEventId={selectedEvent?.id ?? ""} />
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
