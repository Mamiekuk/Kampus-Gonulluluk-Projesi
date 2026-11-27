"use client";

import Link from "next/link";
import {
  ArrowRight, CalendarDays, CheckCircle2, ClipboardList,
  FileCheck2, MapPin, Sparkles, UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { usePreferences } from "@/components/ui-preferences";
import { SKS_CALENDAR_URL, type SksEvent } from "@/lib/sks-calendar";

const journey = [
  { icon: CalendarDays, tr: "Takvimi aç", en: "Open the calendar", trDetail: "SKS'nin yayımladığı onaylı öğrenci topluluğu etkinliklerini gör.", enDetail: "See approved student community events published by SKS." },
  { icon: ClipboardList, tr: "Etkinliği incele", en: "Explore the event", trDetail: "Tarih, saat, yer ve topluluk bilgilerine göz at.", enDetail: "Check the date, time, place and community." },
  { icon: CheckCircle2, tr: "Resmî kaynağa geç", en: "Open the official source", trDetail: "Ayrıntıları SKS takviminden doğrula.", enDetail: "Confirm details on the SKS calendar." },
  { icon: FileCheck2, tr: "Başvurunu ayrı sistemde yap", en: "Apply in the separate system", trDetail: "Öğrenci başvuruları Topluluk Yönetim Sistemi'nde yürütülür.", enDetail: "Student applications are managed in the Community Management System." },
];

export default function Home() {
  const { locale } = usePreferences();
  const en = locale === "en";
  const [upcomingEvents, setUpcomingEvents] = useState<SksEvent[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/sks-takvim", { cache: "no-store", signal: controller.signal })
      .then((response) => response.json() as Promise<{ success: boolean; data?: SksEvent[] }>)
      .then((result) => {
        if (!result.success || controller.signal.aborted) return;
        const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date());
        setUpcomingEvents((result.data ?? []).filter((event) => event.day >= today).slice(0, 3));
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const copy = en
    ? {
        eyebrow: "The campus event calendar", headlineTop: "See the event.", headlineBottom: "Plan your participation.",
        description: "Explore approved student community events from the SKS calendar. Student applications are handled in the separate Community Management System.",
        discover: "Explore events", how: "How it works", note: "Official event information, refreshed hourly",
        processEyebrow: "Four simple steps", processTitle: "Follow the official calendar",
        processDescription: "Find an event here and confirm its details on the SKS calendar. Applications are managed separately.",
        eventsEyebrow: "SKS calendar", eventsTitle: "Upcoming community events", allEvents: "See all events",
        review: "View on SKS", moreEyebrow: "More on campus", moreTitle: "Explore when you need more",
        moreDescription: "Explore Campus+ features and the university's student communities.",
      }
    : {
        eyebrow: "Kampüs etkinlik takvimi", headlineTop: "Etkinliği gör.", headlineBottom: "Katılımını planla.",
        description: "SKS takvimindeki onaylı öğrenci topluluğu etkinliklerini keşfet. Öğrenci başvuruları ayrı Topluluk Yönetim Sistemi'nde yürütülür.",
        discover: "Etkinlikleri keşfet", how: "Nasıl çalışır?", note: "Resmî etkinlik bilgileri saatte bir yenilenir",
        processEyebrow: "Dört basit adım", processTitle: "Resmî takvimi takip et",
        processDescription: "Etkinliği burada bul, ayrıntılarını SKS takviminden doğrula. Başvurular ayrı sistemde yönetilir.",
        eventsEyebrow: "SKS takvimi", eventsTitle: "Yaklaşan topluluk etkinlikleri", allEvents: "Tüm etkinlikler",
        review: "SKS'de görüntüle", moreEyebrow: "Kampüste daha fazlası", moreTitle: "İhtiyaç duyduğunda keşfet",
        moreDescription: "Kampüs+ olanaklarını ve üniversitenin öğrenci topluluklarını keşfet.",
      };

  return (
    <main>
      <SiteHeader />

      <section className="hero-shell home-hero">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles aria-hidden="true" size={16} />{copy.eyebrow}</p>
          <h1>{copy.headlineTop}<br />{copy.headlineBottom}</h1>
          <div className="coral-stroke" aria-hidden="true" />
          <p className="hero-description">{copy.description}</p>
          <div className="home-hero-actions">
            <Link className="primary-button hero-button" href="/etkinlikler">{copy.discover}<ArrowRight aria-hidden="true" size={20} /></Link>
            <Link className="home-hero-text-link" href="#nasil-calisir">{copy.how}</Link>
          </div>
          <p className="home-hero-note"><CheckCircle2 aria-hidden="true" size={18} />{copy.note}</p>
        </div>
        <div className="hero-visual home-hero-visual">
          <div className="paper-shape paper-blue" aria-hidden="true" />
          <div className="paper-shape paper-sage" aria-hidden="true" />
          <div className="paper-shape paper-coral" aria-hidden="true" />
          <img className="hero-students" src="/images/student-collaboration.webp" alt={en ? "Four students collaborating around a laptop" : "Bir dizüstü bilgisayar çevresinde birlikte çalışan dört üniversite öğrencisi"} width={1536} height={1024} fetchPriority="high" decoding="async" />
        </div>
      </section>

      <section className="section-shell home-journey" id="nasil-calisir" aria-labelledby="home-journey-title">
        <div className="home-journey-heading">
          <p className="eyebrow">{copy.processEyebrow}</p>
          <h2 id="home-journey-title">{copy.processTitle}</h2>
          <p>{copy.processDescription}</p>
        </div>
        <ol className="home-journey-grid">
          {journey.map((step, index) => {
            const Icon = step.icon;
            return <li className="paper-card" key={step.tr}>
              <span className="home-journey-number">0{index + 1}</span>
              <span className="home-journey-icon"><Icon aria-hidden="true" size={22} /></span>
              <h3>{en ? step.en : step.tr}</h3>
              <p>{en ? step.enDetail : step.trDetail}</p>
            </li>;
          })}
        </ol>
      </section>

      <section className="section-shell events-section" id="etkinlikler">
        <div className="section-heading">
          <div><p className="eyebrow">{copy.eventsEyebrow}</p><h2>{copy.eventsTitle}</h2></div>
          <Link className="text-link" href="/etkinlikler">{copy.allEvents}<ArrowRight aria-hidden="true" size={18} /></Link>
        </div>
        <div className="event-grid">
          {upcomingEvents.map((etkinlik, index) => (
            <article className="event-card paper-card" key={etkinlik.id}>
              <div className={`event-card-art art-${index + 1}`}>
                <span>{etkinlik.type || "Öğrenci topluluğu"}</span>
                {index === 0 ? <Sparkles aria-hidden="true" size={38} /> : <UsersRound aria-hidden="true" size={38} />}
              </div>
              <div className="event-card-body">
                <p className="event-date">{new Date(`${etkinlik.day}T12:00:00`).toLocaleDateString(en ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric" })}</p>
                <h3>{etkinlik.title}</h3>
                <p className="event-location"><MapPin aria-hidden="true" size={16} />{etkinlik.place || etkinlik.club}</p>
                <a className="secondary-button" href={etkinlik.detailsUrl} target="_blank" rel="noopener noreferrer">{copy.review}<ArrowRight aria-hidden="true" size={17} /></a>
              </div>
            </article>
          ))}
          {!upcomingEvents.length && <article className="event-card paper-card"><div className="event-card-body"><h3>{en ? "View the official SKS calendar" : "Resmî SKS takvimini incele"}</h3><p>{en ? "New approved events appear here after the calendar refreshes." : "Onaylı etkinlikler takvim yenilendiğinde burada görünür."}</p><a className="secondary-button" href={SKS_CALENDAR_URL} target="_blank" rel="noopener noreferrer">{copy.review}<ArrowRight aria-hidden="true" size={17} /></a></div></article>}
        </div>
      </section>

      <section className="section-shell home-more" aria-labelledby="home-more-title">
        <div className="home-more-heading"><p className="eyebrow">{copy.moreEyebrow}</p><h2 id="home-more-title">{copy.moreTitle}</h2><p>{copy.moreDescription}</p></div>
        <div className="home-more-links">
          <Link className="paper-card" href="/kampus-plus"><Sparkles aria-hidden="true" /><span>{en ? "Campus+ features" : "Kampüs+ olanakları"}</span><ArrowRight aria-hidden="true" size={18} /></Link>
          <Link className="paper-card" href="/kulupler"><UsersRound aria-hidden="true" /><span>{en ? "Explore communities" : "Toplulukları keşfet"}</span><ArrowRight aria-hidden="true" size={18} /></Link>
        </div>
      </section>
    </main>
  );
}
