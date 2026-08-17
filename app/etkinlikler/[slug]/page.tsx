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
import { VolunteerApplicationModal } from "@/components/volunteer-application-modal";
import { VolunteerCapacityBar } from "@/components/volunteer-capacity-bar";
import { etkinlikler } from "@/lib/demo-data";
import { getChatGPTUser } from "@/app/chatgpt-auth";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = etkinlikler.find((item) => item.slug === slug);
  return { title: event?.ad ?? "Etkinlik" };
}

export default async function EventDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const event = etkinlikler.find((item) => item.slug === slug);
  if (!event) notFound();
  const user = await getChatGPTUser();

  return (
    <main>
      <SiteHeader />
      <div className="detail-shell">
        <Link className="back-link" href="/#etkinlikler">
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
            <p className="eyebrow">{event.tema}</p>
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
                <span>Konum</span>
                <strong>{event.konum}</strong>
              </div>
            </div>
          </div>

          <aside className="application-sidebar paper-card">
            <p className="sidebar-kicker">Gönüllü ekibine katıl</p>
            <h2>Bu etkinlikte senin için bir yer var.</h2>
            <VolunteerCapacityBar
              dolu={event.dolu}
              kontenjan={event.kontenjan}
            />
            <VolunteerApplicationModal
              eventSlug={event.slug}
              eventName={event.ad}
              applicantName={user?.displayName ?? "Öğrenci"}
              applicantEmail={user?.email ?? "Giriş yapmanız gerekiyor"}
            />
            <p className="privacy-note">
              Başvurunda yalnızca profil bilgilerin ve motivasyon notun paylaşılır.
            </p>
          </aside>
        </section>

        <section className="goals-section">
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
        </section>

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
