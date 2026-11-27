import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  HeartHandshake,
  MapPin,
  Target,
  UsersRound,
  WandSparkles,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { etkinlikler } from "@/lib/demo-data";
import { getDatabase } from "@/lib/organization-db";
import { activityIdFromSlug, recordedEventToCard, type RecordedEventRow } from "@/lib/public-events";

type PageProps = { params: Promise<{ slug: string }> };

async function findRecordedEvent(slug: string): Promise<RecordedEventRow | null> {
  const activityId = activityIdFromSlug(slug);
  if (!activityId) return null;
  try {
    const db = await getDatabase();
    return await db.prepare(`SELECT e.*, (SELECT COUNT(*) FROM gonullu_basvurulari gb
      WHERE gb.etkinlik_id = e.id AND gb.durum = 'ONAYLANDI') AS approved_count
      FROM etkinlikler e WHERE e.faaliyet_id = ? AND e.id NOT LIKE 'test-event:%'
      AND e.id NOT LIKE 'public-event:%' LIMIT 1`)
      .bind(activityId).first<RecordedEventRow>();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const example = etkinlikler.find((item) => item.slug === slug);
  const recorded = example ? null : await findRecordedEvent(slug);
  return { title: example?.ad ?? recorded?.faaliyet_adi ?? "Etkinlik" };
}

export default async function EventDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const example = etkinlikler.find((item) => item.slug === slug);
  const recorded = example ? null : await findRecordedEvent(slug);
  const event = example ?? (recorded ? recordedEventToCard(recorded) : null);
  if (!event) notFound();

  return (
    <main>
      <SiteHeader />
      <div className="detail-shell">
        <Link className="back-link" href="/etkinlikler">
          <ArrowLeft aria-hidden="true" size={17} />
          Etkinliklere dön
        </Link>

        <section className="detail-hero">
          <div className="detail-main">
            <div className="tag-row">
              {event.etiketler.map((tag) => (
                <span className="soft-tag" key={tag}>
                  {tag}
                </span>
              ))}
            </div>
            <p className="eyebrow">{example ? `Örnek etkinlik · ${event.tema}` : event.tema}</p>
            <h1>{event.ad}</h1>
            <p className="detail-lead">{event.aciklama}</p>
            <div className="detail-meta-grid">
              <div>
                <CalendarDays aria-hidden="true" />
                <span>Tarih</span>
                <strong>{event.tarih}</strong>
              </div>
              <div>
                <Clock3 aria-hidden="true" />
                <span>Saat</span>
                <strong>{event.saat}</strong>
              </div>
              <div>
                <MapPin aria-hidden="true" />
                <span>{recorded ? "Düzenleyen birim" : "Konum"}</span>
                <strong>{recorded?.duzenleyen_birim ?? event.konum}</strong>
              </div>
            </div>
          </div>

          <aside className="application-sidebar paper-card">
            <p className="sidebar-kicker">Etkinlik takvimi</p>
            <h2>Güncel kayıtları SKS takviminden incele.</h2>
            <p>Bu eski etkinlik sayfası yalnızca bilgi amaçlı tutulur. Güncel etkinlikler SKS takviminden alınır.</p>
            <p className="privacy-note">
              Öğrenci başvuruları üniversitenin ayrı Topluluk Yönetim Sistemi üzerinden yürütülür.
            </p>
            <Link className="primary-button" href="/etkinlikler">Güncel takvime git</Link>
          </aside>
        </section>

        {recorded ? <section className="goals-section">
          <div className="goals-heading">
            <p className="eyebrow">Etkinlik kaydı</p>
            <h2>Organizatörün paylaştığı bilgiler</h2>
            <p>Düzenleyen birim: {recorded.duzenleyen_birim}</p>
            <p>Faaliyet türü: {recorded.faaliyet_turu}</p>
            {recorded.cikti_aciklamasi && <p>Hedeflenen çıktı: {recorded.cikti_aciklamasi}</p>}
          </div>
        </section> : <section className="goals-section">
          <div className="goals-heading">
            <p className="eyebrow">Proje hedefleri</p>
            <h2>Bir günden daha fazlası.</h2>
            <p>
              Her etkinlik ölçülebilir bir çıktı ve kampüsün ötesine taşan bir
              toplumsal katkı için tasarlanır.
            </p>
          </div>
          <div className="goals-grid">
            <article className="goal-card paper-card">
              <Target aria-hidden="true" />
              <span>Etkinliğin amacı</span>
              <h3>Birlikte üretmek</h3>
              <p>{event.amac}</p>
            </article>
            <article className="goal-card paper-card">
              <WandSparkles aria-hidden="true" />
              <span>Hedeflenen çıktı</span>
              <h3>Somut sonuç</h3>
              <p>{event.cikti}</p>
            </article>
            <article className="goal-card paper-card">
              <UsersRound aria-hidden="true" />
              <span>Hedef kitle</span>
              <h3>Disiplinler arası ekip</h3>
              <p>{event.hedefKitle}</p>
            </article>
            <article className="goal-card paper-card">
              <HeartHandshake aria-hidden="true" />
              <span>Beklenen katkı</span>
              <h3>Kalıcı sosyal etki</h3>
              <p>{event.katkı}</p>
            </article>
          </div>
        </section>}

        <section className="detail-callout">
          <div>
            <p className="eyebrow">Sorun mu var?</p>
            <h2>Organizatörle iletişime geç.</h2>
          </div>
          <p>
            Sağlık, Kültür ve Spor Daire Başkanlığı
            <br />
            <a href="mailto:sks@erdogan.edu.tr"><strong>sks@erdogan.edu.tr</strong></a>
          </p>
        </section>
      </div>
    </main>
  );
}
