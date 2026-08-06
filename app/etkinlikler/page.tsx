"use client";

import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Search,
  SlidersHorizontal,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { etkinlikler } from "@/lib/demo-data";

const themes = ["Tümü", ...Array.from(new Set(etkinlikler.map((item) => item.tema)))];

export default function EventsPage() {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState("Tümü");
  const filtered = useMemo(
    () =>
      etkinlikler.filter(
        (event) =>
          (theme === "Tümü" || event.tema === theme) &&
          `${event.ad} ${event.konum} ${event.etiketler.join(" ")}`
            .toLocaleLowerCase("tr-TR")
            .includes(query.toLocaleLowerCase("tr-TR")),
      ),
    [query, theme],
  );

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

        <p className="result-count">{filtered.length} etkinlik bulundu</p>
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
