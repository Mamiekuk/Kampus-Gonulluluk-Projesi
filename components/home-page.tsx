"use client";

import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  Building2,
  CalendarDays,
  Gift,
  Images,
  Leaf,
  MapPin,
  Navigation,
  ShieldCheck,
  Sparkles,
  Trophy,
  UsersRound,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { usePreferences } from "@/components/ui-preferences";
import { etkinlikler } from "@/lib/demo-data";

export default function Home() {
  const featured = etkinlikler[0];
  const { locale } = usePreferences();
  const copy = locale === "tr"
    ? {
        eyebrow: "Kampüsün iyilik ağı",
        headlineTop: "Kampüste",
        headlineBottom: "bir iz bırak.",
        description: "İlgi alanlarına uygun gönüllülük fırsatlarını keşfet, başvurunu ve akademik katkını tek yerden takip et.",
        discover: "Etkinlikleri keşfet",
        proofStrong: "1.240+ öğrenci",
        proof: "bu dönem gönüllü oldu",
        aiEyebrow: "AI akıllı eşleştirme",
        aiTitle: "Bu hafta sana özel 3 fırsat",
        aiDescription: "Bölümün, müsait günlerin ve ilgi alanların birlikte değerlendirildi.",
        allFeatures: "Tüm Kampüs+ özellikleri",
        platformEyebrow: "Tek kampüs, tek iyilik ağı",
        platformTitle: "Gönüllülüğün bütün yolculuğu burada",
        platformDescription: "Başvurudan akademik krediye, puandan kampüs hikâyelerine kadar her rol için bağlantılı bir deneyim.",
      }
    : {
        eyebrow: "The campus kindness network",
        headlineTop: "Make your mark",
        headlineBottom: "on campus.",
        description: "Discover volunteering opportunities that fit your interests and track applications and academic impact in one place.",
        discover: "Explore events",
        proofStrong: "1,240+ students",
        proof: "volunteered this term",
        aiEyebrow: "AI smart matching",
        aiTitle: "3 opportunities picked for you this week",
        aiDescription: "Your department, availability and interests were evaluated together.",
        allFeatures: "Explore all Campus+ features",
        platformEyebrow: "One campus, one kindness network",
        platformTitle: "The complete volunteering journey",
        platformDescription: "A connected experience for every role—from applications and academic credit to rewards and campus stories.",
      };

  return (
    <main>
      <SiteHeader />

      <section className="hero-shell">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sparkles aria-hidden="true" size={16} />
            {copy.eyebrow}
          </p>
          <h1>
            {copy.headlineTop}
            <br />
            {copy.headlineBottom}
          </h1>
          <div className="coral-stroke" aria-hidden="true" />
          <p className="hero-description">
            {copy.description}
          </p>
          <Link className="primary-button hero-button" href="#etkinlikler">
            {copy.discover}
            <ArrowRight aria-hidden="true" size={21} />
          </Link>
          <div className="hero-proof" aria-label="Topluluk özeti">
            <span className="avatar-stack" aria-hidden="true">
              <i>EA</i>
              <i>MK</i>
              <i>SD</i>
            </span>
            <p>
              <strong>{copy.proofStrong}</strong>
              <span>{copy.proof}</span>
            </p>
          </div>
        </div>

        <div className="hero-visual" aria-label="Öne çıkan etkinlik">
          <div className="paper-shape paper-blue" aria-hidden="true" />
          <div className="paper-shape paper-sage" aria-hidden="true" />
          <div className="paper-shape paper-coral" aria-hidden="true" />
          <div className="dot-pattern" aria-hidden="true" />
          <img
            className="hero-students"
            src="/images/student-collaboration.webp"
            alt="Bir dizüstü bilgisayar çevresinde birlikte çalışan dört üniversite öğrencisi"
            width={1536}
            height={1024}
            fetchPriority="high"
            decoding="async"
          />

          <Link
            className="featured-event-card paper-card"
            href={`/etkinlikler/${featured.slug}`}
          >
            <div className="event-icon">
              <Sparkles aria-hidden="true" size={25} />
            </div>
            <div className="featured-event-heading">
              <span>İlgi alanlarına göre önerildi</span>
              <h2>{featured.ad}</h2>
            </div>
            <div className="featured-meta">
              <span>
                <CalendarDays aria-hidden="true" size={17} />
                {featured.tarih}
              </span>
              <span>
                <MapPin aria-hidden="true" size={17} />
                {featured.konum}
              </span>
            </div>
            <div className="tag-row">
              {featured.etiketler.map((etiket) => (
                <span className="soft-tag" key={etiket}>
                  {etiket}
                </span>
              ))}
            </div>
            <div className="capacity-row">
              <span>
                <UsersRound aria-hidden="true" size={18} />
                <strong>{featured.dolu}</strong> / {featured.kontenjan} Gönüllü
              </span>
              <div className="mini-progress" aria-hidden="true">
                <i
                  style={{
                    width: `${(featured.dolu / featured.kontenjan) * 100}%`,
                  }}
                />
              </div>
            </div>
          </Link>

          <aside className="week-card paper-card" aria-label="Bu hafta özeti">
            <p>
              <Leaf aria-hidden="true" size={17} />
              Bu hafta
            </p>
            <strong>6</strong>
            <span>etkinlik</span>
            <hr />
            <strong>14</strong>
            <span>yeni fırsat</span>
          </aside>
        </div>
      </section>

      <section className="section-shell ai-match-section" aria-labelledby="ai-match-title">
        <div className="ai-match-heading">
          <span className="feature-icon coral"><BrainCircuit aria-hidden="true" /></span>
          <div>
            <p className="eyebrow">{copy.aiEyebrow}</p>
            <h2 id="ai-match-title">{copy.aiTitle}</h2>
            <p>{copy.aiDescription}</p>
          </div>
          <Link className="text-link" href="/kampus-plus#ai">
            {copy.allFeatures} <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
        <div className="match-grid">
          {etkinlikler.map((etkinlik, index) => (
            <Link className="match-card paper-card" href={`/etkinlikler/${etkinlik.slug}`} key={etkinlik.slug}>
              <span className="match-score">%{[96, 91, 87][index]} eşleşme</span>
              <p>{index === 0 ? "Teknoloji · Çarşamba" : index === 1 ? "Çevre · Pazar" : "Eğitim · Cuma"}</p>
              <h3>{etkinlik.ad}</h3>
              <span><MapPin aria-hidden="true" size={15} /> {etkinlik.konum}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section-shell events-section" id="etkinlikler">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Sana özel seçkiler</p>
            <h2>İlgine dokunan fırsatlar</h2>
          </div>
          <Link className="text-link" href="/etkinlikler">
            Tümünü gör <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
        <div className="event-grid">
          {etkinlikler.map((etkinlik, index) => (
            <article className="event-card paper-card" key={etkinlik.slug}>
              <div className={`event-card-art art-${index + 1}`}>
                <span>{etkinlik.tema}</span>
                {index === 0 ? (
                  <Sparkles aria-hidden="true" size={38} />
                ) : index === 1 ? (
                  <Leaf aria-hidden="true" size={38} />
                ) : (
                  <UsersRound aria-hidden="true" size={38} />
                )}
              </div>
              <div className="event-card-body">
                <p className="event-date">{etkinlik.tarih}</p>
                <h3>{etkinlik.ad}</h3>
                <p className="event-location">
                  <MapPin aria-hidden="true" size={16} />
                  {etkinlik.konum}
                </p>
                <div className="capacity-summary">
                  <div>
                    <span>Kontenjan</span>
                    <strong>
                      {etkinlik.dolu}/{etkinlik.kontenjan}
                    </strong>
                  </div>
                  <div className="progress-track">
                    <i
                      style={{
                        width: `${(etkinlik.dolu / etkinlik.kontenjan) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <Link
                  className="secondary-button"
                  href={`/etkinlikler/${etkinlik.slug}`}
                >
                  Etkinliği incele
                  <ArrowRight aria-hidden="true" size={17} />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-shell platform-section">
        <div className="platform-heading">
          <p className="eyebrow">{copy.platformEyebrow}</p>
          <h2>{copy.platformTitle}</h2>
          <p>{copy.platformDescription}</p>
        </div>
        <div className="platform-grid">
          {[
            { href: "/akademik", icon: ShieldCheck, title: "Akademik etki", copy: "AKTS raporu ve dijital onay akışları" },
            { href: "/liderlik", icon: Trophy, title: "Kampüs liderliği", copy: "Gönüllü, fakülte ve kulüp sıralamaları" },
            { href: "/oduller", icon: Gift, title: "İyilik puanı", copy: "Sponsor kuponları ve deneyim ödülleri" },
            { href: "/harita", icon: Navigation, title: "Harita & birlikte git", copy: "Konum, yol tarifi ve yol arkadaşı grupları" },
            { href: "/hikayeler", icon: Images, title: "Hikâyeler & albüm", copy: "24 saatlik paylaşımlar ve dijital arşiv" },
            { href: "/kulupler", icon: Building2, title: "Onaylı topluluklar", copy: "Kurumsal rozetli kulüp profilleri" },
          ].map(({ href, icon: Icon, title, copy: featureCopy }) => (
            <Link className="platform-card paper-card" href={href} key={href}>
              <span><Icon aria-hidden="true" /></span>
              <div><h3>{title}</h3><p>{featureCopy}</p></div>
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
          ))}
        </div>
      </section>

      <section className="impact-band">
        <div>
          <p className="eyebrow">Birlikte çoğalır</p>
          <h2>Bir öğleden sonrası, kalıcı bir etki.</h2>
        </div>
        <dl>
          <div>
            <dt>Aktif gönüllü</dt>
            <dd>1.240+</dd>
          </div>
          <div>
            <dt>Tamamlanan etkinlik</dt>
            <dd>86</dd>
          </div>
          <div>
            <dt>Toplumsal katkı</dt>
            <dd>4.800 saat</dd>
          </div>
        </dl>
      </section>

      <footer className="site-footer">
        <Link className="brand footer-brand" href="/">
          Kampüs Gönüllülük
        </Link>
        <p>Üniversite topluluğunu iyilik etrafında buluşturur.</p>
        <span>© 2026 Kampüs Gönüllülük</span>
      </footer>
    </main>
  );
}
