"use client";

import {
  ArrowRight,
  CalendarRange,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Search,
  SlidersHorizontal,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { etkinlikler } from "@/lib/demo-data";

const themes = ["Tümü", ...Array.from(new Set(etkinlikler.map((item) => item.tema)))];
const weekDays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];

function dateFromIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

function capitalizedMonth(date: Date) {
  const label = date.toLocaleDateString("tr-TR", {
    month: "long",
    year: "numeric",
  });
  return label.charAt(0).toLocaleUpperCase("tr-TR") + label.slice(1);
}

export default function EventsPage() {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("Tümü");
  const firstEventDate = dateFromIso(etkinlikler[0]?.tarihIso ?? "2026-08-01");
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(firstEventDate.getFullYear(), firstEventDate.getMonth(), 1, 12),
  );
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const eventsByDate = useMemo(() => {
    const result = new Map<string, typeof etkinlikler>();
    etkinlikler.forEach((event) => {
      result.set(event.tarihIso, [...(result.get(event.tarihIso) ?? []), event]);
    });
    return result;
  }, []);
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
  const filtered = useMemo(
    () =>
      etkinlikler.filter(
        (event) =>
          (!selectedDate || event.tarihIso === selectedDate) &&
          (theme === "Tümü" || event.tema === theme) &&
          `${event.ad} ${event.konum} ${event.etiketler.join(" ")}`
            .toLocaleLowerCase("tr-TR")
            .includes(query.toLocaleLowerCase("tr-TR")),
      ),
    [query, selectedDate, theme],
  );

  function moveMonth(offset: number) {
    setVisibleMonth(
      (current) => new Date(current.getFullYear(), current.getMonth() + offset, 1, 12),
    );
    setSelectedDate(null);
  }

  return (
    <main>
      <SiteHeader />
      <div className="events-list-shell">
        <section className="events-list-heading">
          <div>
            <p className="eyebrow">Etkinlik keşfi</p>
            <h1>Kampüste sana göre bir fırsat var.</h1>
            <p>
              İlgi alanlarına, tarihine ve toplumsal etkisine göre gönüllülük
              etkinliklerini keşfet.
            </p>
          </div>
          <div className="events-search">
            <Search aria-hidden="true" size={19} />
            <input
              type="search"
              value={query}
              placeholder="Etkinlik veya ilgi alanı ara"
              aria-label="Etkinlik ara"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </section>

        <div className="event-filter-bar">
          <span>
            <SlidersHorizontal aria-hidden="true" size={16} />
            Temaya göre filtrele
          </span>
          <div>
            {themes.map((item) => (
              <button
                className={theme === item ? "is-active" : ""}
                key={item}
                type="button"
                onClick={() => setTheme(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <section className="event-calendar paper-card" aria-labelledby="calendar-heading">
          <div className="calendar-toolbar">
            <div>
              <span className="calendar-icon"><CalendarRange aria-hidden="true" /></span>
              <div>
                <p className="eyebrow">Aylık görünüm</p>
                <h2 id="calendar-heading">{capitalizedMonth(visibleMonth)}</h2>
              </div>
            </div>
            <div className="calendar-navigation" aria-label="Takvim ayı seçimi">
              <button type="button" onClick={() => moveMonth(-1)} aria-label="Önceki ay">
                <ChevronLeft aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setVisibleMonth(
                    new Date(firstEventDate.getFullYear(), firstEventDate.getMonth(), 1, 12),
                  );
                  setSelectedDate(null);
                }}
              >
                Etkinlik ayı
              </button>
              <button type="button" onClick={() => moveMonth(1)} aria-label="Sonraki ay">
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
          <div className="calendar-grid-scroll">
            <div className="calendar-grid">
              {weekDays.map((day) => <span className="calendar-weekday" key={day}>{day}</span>)}
              {calendarDays.map((item, index) => item ? (
                <button
                  className={`calendar-day${item.events.length ? " has-event" : ""}${selectedDate === item.iso ? " is-selected" : ""}`}
                  type="button"
                  key={item.iso}
                  onClick={() => setSelectedDate((current) => current === item.iso ? null : item.iso)}
                  aria-pressed={selectedDate === item.iso}
                  aria-label={`${item.day} ${capitalizedMonth(visibleMonth)}${item.events.length ? `, ${item.events.length} etkinlik` : ""}`}
                >
                  <span className="calendar-day-number">{item.day}</span>
                  {item.events.map((event) => <span className="calendar-event-chip" key={event.slug}>{event.ad}</span>)}
                </button>
              ) : <span className="calendar-day is-empty" key={`empty-${index}`} />)}
            </div>
          </div>
          <p className="calendar-help">Bir güne dokunarak o tarihteki etkinlikleri filtreleyebilirsin.</p>
        </section>

        <div className="event-results-heading">
          <p className="result-count">{filtered.length} etkinlik bulundu</p>
          {selectedDate && (
            <button type="button" onClick={() => setSelectedDate(null)}>
              {dateFromIso(selectedDate).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}
              <X aria-hidden="true" size={14} />
            </button>
          )}
        </div>
        <section className="full-event-grid" aria-live="polite">
          {filtered.map((event, index) => (
            <article className="full-event-card paper-card" key={event.slug}>
              <div className={`full-event-art art-${index + 1}`}>
                <span>{event.tema}</span>
                <strong>{String(index + 1).padStart(2, "0")}</strong>
              </div>
              <div className="full-event-body">
                <p className="event-date">{event.tarih}</p>
                <h2>{event.ad}</h2>
                <p>{event.aciklama}</p>
                <div className="full-event-meta">
                  <span>
                    <CalendarDays aria-hidden="true" size={16} />
                    {event.saat}
                  </span>
                  <span>
                    <MapPin aria-hidden="true" size={16} />
                    {event.konum}
                  </span>
                  <span>
                    <UsersRound aria-hidden="true" size={16} />
                    {event.dolu}/{event.kontenjan} gönüllü
                  </span>
                </div>
                <div className="full-event-footer">
                  <div className="tag-row">
                    {event.etiketler.map((tag) => (
                      <span className="soft-tag" key={tag}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <Link href={`/etkinlikler/${event.slug}`}>
                    İncele <ArrowRight aria-hidden="true" size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </section>
        {filtered.length === 0 && (
          <div className="empty-events">
            <Search aria-hidden="true" />
            <h2>Bu filtrelerle eşleşen etkinlik yok.</h2>
            <p>Arama sözcüğünü veya tema seçimini değiştirmeyi deneyebilirsin.</p>
          </div>
        )}
      </div>
    </main>
  );
}
