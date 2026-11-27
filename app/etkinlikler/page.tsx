"use client";

import {
  ArrowRight, CalendarDays, CalendarRange, ChevronLeft, ChevronRight,
  ExternalLink, MapPin, Search, SlidersHorizontal, UsersRound, X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { groupSksEventsByStartDay, SKS_CALENDAR_URL, SKS_REFRESH_MS, type SksEvent } from "@/lib/sks-calendar";

const weekDays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function dateFromIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function todayInIstanbul() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date());
}

function capitalizedMonth(date: Date) {
  const label = date.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
  return label.charAt(0).toLocaleUpperCase("tr-TR") + label.slice(1);
}

function formatEventDate(event: SksEvent) {
  const start = dateFromIso(event.day).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  if (event.end === event.day) return start;
  const end = dateFromIso(event.end).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
  return `${start} – ${end}`;
}

export default function EventsPage() {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("Tümü");
  const [showPast, setShowPast] = useState(false);
  const [events, setEvents] = useState<SksEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState("");
  const [fetchedAt, setFetchedAt] = useState("");
  const [stale, setStale] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1, 12);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/sks-takvim", { cache: "no-store" });
        const result = await response.json() as {
          success: boolean; data?: SksEvent[]; fetchedAt?: string; stale?: boolean; message?: string;
        };
        if (!response.ok || !result.success) throw new Error(result.message ?? "SKS takvimi alınamadı.");
        if (!active) return;
        const next = result.data ?? [];
        setEvents(next);
        setFetchedAt(result.fetchedAt ?? "");
        setStale(result.stale === true);
        setCatalogError("");
        const today = todayInIstanbul();
        const upcoming = next.find((event) => event.day >= today);
        if (upcoming) {
          const date = dateFromIso(upcoming.day);
          setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1, 12));
        }
      } catch (cause) {
        if (active) setCatalogError(cause instanceof Error ? cause.message : "SKS takvimi alınamadı.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    const timer = window.setInterval(() => void load(), SKS_REFRESH_MS);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  const themes = useMemo(() => ["Tümü", ...Array.from(new Set(events.map((event) => event.type).filter(Boolean)))], [events]);
  const eventsByDate = useMemo(() => groupSksEventsByStartDay(events), [events]);
  const calendarDays = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const dayCount = new Date(year, month + 1, 0).getDate();
    const mondayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
    const blanks = Array.from({ length: mondayOffset }, () => null);
    const days = Array.from({ length: dayCount }, (_, index) => {
      const day = index + 1;
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      return { day, iso, events: eventsByDate.get(iso) ?? [] };
    });
    return [...blanks, ...days];
  }, [eventsByDate, visibleMonth]);
  const filtered = useMemo(() => events.filter((event) =>
    (selectedDate ? event.day === selectedDate : showPast || event.end >= todayInIstanbul())
    && (theme === "Tümü" || event.type === theme)
    && `${event.title} ${event.club} ${event.place} ${event.type}`
      .toLocaleLowerCase("tr-TR").includes(query.toLocaleLowerCase("tr-TR")),
  ), [events, query, selectedDate, showPast, theme]);

  function moveMonth(offset: number) {
    setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + offset, 1, 12));
    setSelectedDate(null);
  }

  return <main>
    <SiteHeader />
    <div className="events-list-shell">
      <section className="events-list-heading">
        <div>
          <p className="eyebrow">SKS öğrenci toplulukları takvimi</p>
          <h1>Kampüsteki etkinlikleri keşfet.</h1>
          <p>Bu takvim, Recep Tayyip Erdoğan Üniversitesi Sağlık, Kültür ve Spor Daire Başkanlığının yayımladığı onaylı öğrenci topluluğu etkinliklerini gösterir.</p>
          <p className="events-source-note">Veriler saatte bir yenilenir. Öğrenci başvuruları ayrı Topluluk Yönetim Sistemi üzerinden yürütülür; bu takvim başvuru ve yoklama bilgisi içermez.</p>
          {fetchedAt && <p className="events-source-note" role="status">Son alınan veri: {new Date(fetchedAt).toLocaleString("tr-TR")}</p>}
          {stale && <p role="alert">Güncel SKS takvimi alınamadı; {events.length} eski kayıt gösteriliyor. <a href={SKS_CALENDAR_URL} target="_blank" rel="noopener noreferrer">Güncel SKS takvimini aç</a></p>}
          {catalogError && <p role="alert">{catalogError} <a href={SKS_CALENDAR_URL} target="_blank" rel="noopener noreferrer">SKS takvimini aç</a></p>}
        </div>
        <div className="events-search">
          <Search aria-hidden="true" size={19} />
          <input type="search" value={query} placeholder="Etkinlik veya topluluk ara" aria-label="Etkinlik ara" onChange={(event) => setQuery(event.target.value)} />
        </div>
      </section>

      <div className="event-filter-bar">
        <span><SlidersHorizontal aria-hidden="true" size={16} /> Türüne göre filtrele</span>
        <div>{themes.map((item) => <button className={theme === item ? "is-active" : ""} key={item} type="button" onClick={() => setTheme(item)}>{item}</button>)}</div>
      </div>

      <section className="event-calendar paper-card" aria-labelledby="calendar-heading">
        <div className="calendar-toolbar">
          <div><span className="calendar-icon"><CalendarRange aria-hidden="true" /></span><div><p className="eyebrow">Aylık görünüm</p><h2 id="calendar-heading">{capitalizedMonth(visibleMonth)}</h2></div></div>
          <div className="calendar-navigation" aria-label="Takvim ayı seçimi">
            <button type="button" onClick={() => moveMonth(-1)} aria-label="Önceki ay"><ChevronLeft aria-hidden="true" /></button>
            <button type="button" onClick={() => {
              const today = todayInIstanbul();
              const first = events.find((event) => event.day >= today);
              if (first) {
                const date = dateFromIso(first.day);
                setVisibleMonth(new Date(date.getFullYear(), date.getMonth(), 1, 12));
              }
              setSelectedDate(null);
            }}>İlk güncel etkinlik</button>
            <button type="button" onClick={() => moveMonth(1)} aria-label="Sonraki ay"><ChevronRight aria-hidden="true" /></button>
          </div>
        </div>
        <div className="calendar-grid-scroll"><div className="calendar-grid">
          {weekDays.map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
          {calendarDays.map((item, index) => item ? <button
            className={`calendar-day${item.events.length ? " has-event" : ""}${selectedDate === item.iso ? " is-selected" : ""}`}
            type="button" key={item.iso}
            onClick={() => setSelectedDate((current) => current === item.iso ? null : item.iso)}
            aria-pressed={selectedDate === item.iso}
            aria-label={`${item.day} ${capitalizedMonth(visibleMonth)}${item.events.length ? `, ${item.events.length} etkinlik` : ""}`}>
            <span className="calendar-day-number">{item.day}</span>
            {item.events.slice(0, 2).map((event) => <span className="calendar-event-chip" key={event.id}>{event.title}</span>)}
            {item.events.length > 2 && <span className="calendar-event-chip">+{item.events.length - 2} etkinlik</span>}
          </button> : <span className="calendar-day is-empty" key={`empty-${index}`} />)}
        </div></div>
        <p className="calendar-help">Etkinlikler takvimde başlangıç gününde görünür. Bir güne dokunarak o gün başlayan etkinlikleri filtreleyebilirsin; tarih aralığı etkinlik kartında gösterilir.</p>
      </section>

      <div className="event-results-heading">
        <p className="result-count">{loading ? "Etkinlikler yükleniyor…" : `${filtered.length} etkinlik bulundu${!showPast && !selectedDate ? " · güncel ve yaklaşan" : ""}`}</p>
        {!selectedDate && <button type="button" onClick={() => setShowPast((current) => !current)}>{showPast ? "Geçmiş etkinlikleri gizle" : "Geçmiş etkinlikleri göster"}</button>}
        {selectedDate && <button type="button" onClick={() => setSelectedDate(null)}>{dateFromIso(selectedDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}<X aria-hidden="true" size={14} /></button>}
      </div>
      <section className="full-event-grid" aria-live="polite">
        {filtered.map((event, index) => <article className="full-event-card paper-card" key={event.id}>
          <div className={`full-event-art art-${(index % 4) + 1}`}><span>{event.type || "Öğrenci topluluğu"}</span><strong>{String(index + 1).padStart(2, "0")}</strong></div>
          <div className="full-event-body">
            <p className="event-date">{formatEventDate(event)}</p>
            <h2>{event.title}</h2>
            <p>{event.club}</p>
            <div className="full-event-meta">
              <span><CalendarDays aria-hidden="true" size={16} />{event.time || "Saat belirtilmemiş"}</span>
              <span><MapPin aria-hidden="true" size={16} />{event.place || "Konum belirtilmemiş"}</span>
              <span><UsersRound aria-hidden="true" size={16} />{event.club}</span>
            </div>
            <div className="full-event-footer">
              <div className="tag-row"><span className="soft-tag">SKS onaylı</span>{event.type && <span className="soft-tag">{event.type}</span>}</div>
              <a href={event.detailsUrl} target="_blank" rel="noopener noreferrer">SKS'de görüntüle <ExternalLink aria-hidden="true" size={16} /></a>
            </div>
          </div>
        </article>)}
      </section>
      {!loading && filtered.length === 0 && <div className="empty-events"><Search aria-hidden="true" /><h2>{catalogError ? "Takvim şu anda yüklenemiyor." : "Bu filtrelerle eşleşen etkinlik yok."}</h2><p>{catalogError ? "Etkinlikleri doğrudan SKS takviminden inceleyebilirsin." : "Arama sözcüğünü veya tür seçimini değiştirmeyi deneyebilirsin."}</p><a href={SKS_CALENDAR_URL} target="_blank" rel="noopener noreferrer">Resmî takvimi aç <ArrowRight aria-hidden="true" size={16} /></a></div>}
    </div>
  </main>;
}
