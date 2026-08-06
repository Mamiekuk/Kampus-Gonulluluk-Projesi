import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CalendarDays,
  Leaf,
  MapPin,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { etkinlikler } from "@/lib/demo-data";

export default function Home() {
  const featured = etkinlikler[0];

  return (
    <main>
      <SiteHeader />

      <section className="hero-shell">
        <div className="hero-copy">
          <p className="eyebrow">
            <Sparkles aria-hidden="true" size={16} />
            Kampüsün iyilik ağı
          </p>
          <h1>
            Kampüste
            <br />
            bir iz bırak.
          </h1>
          <div className="coral-stroke" aria-hidden="true" />
          <p className="hero-description">
            İlgi alanlarına uygun gönüllülük fırsatlarını keşfet, başvurunu
            takip et.
          </p>
          <Link className="primary-button hero-button" href="#etkinlikler">
            Etkinlikleri Keşfet
            <ArrowRight aria-hidden="true" size={21} />
          </Link>
          <div className="hero-proof" aria-label="Topluluk özeti">
            <span className="avatar-stack" aria-hidden="true">
              <i>EA</i>
              <i>MK</i>
              <i>SD</i>
            </span>
            <p>
              <strong>1.240+ öğrenci</strong>
              <span>bu dönem gönüllü oldu</span>
            </p>
          </div>
        </div>

        <div className="hero-visual" aria-label="Öne çıkan etkinlik">
          <div className="paper-shape paper-blue" aria-hidden="true" />
          <div className="paper-shape paper-sage" aria-hidden="true" />
          <div className="paper-shape paper-coral" aria-hidden="true" />
          <div className="dot-pattern" aria-hidden="true" />
          <Image
            className="hero-students"
            src="/images/student-collaboration.webp"
            alt="Bir dizüstü bilgisayar çevresinde birlikte çalışan dört üniversite öğrencisi"
            width={1536}
            height={1024}
            priority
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
