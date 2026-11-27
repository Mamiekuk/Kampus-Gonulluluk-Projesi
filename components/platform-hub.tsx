"use client";

import {
  ArrowRight,
  Building2,
  CalendarDays,
  Images,
  MapPin,
  Sparkles,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { AiEventMatches } from "@/components/ai-event-matches";
import { AiGoodnessAssistant } from "@/components/ai-goodness-assistant";
import { usePreferences } from "@/components/ui-preferences";

const campusBenefits = [
  {
    href: "/etkinlikler",
    icon: CalendarDays,
    label: "Takvimi incele",
    title: "Etkinlikleri keşfet",
    description: "SKS takvimindeki onaylı etkinlikleri gör. Başvurular Topluluk Yönetim Sistemi'nde yapılır.",
    action: "Takvime git",
  },
  {
    href: "/kulupler",
    icon: Building2,
    label: "Topluluğunu bul",
    title: "Öğrenci topluluklarını tanı",
    description: "Üniversitenin resmî listesindeki toplulukları ve çalışma alanlarını incele.",
    action: "Toplulukları gör",
  },
  {
    href: "/harita",
    icon: MapPin,
    label: "Keşfet",
    title: "Kampüsü kolayca kullan",
    description: "Kampüs noktalarını haritada incele ve yol tarifi al.",
    action: "Haritayı aç",
  },
  {
    href: "/hikayeler",
    icon: Images,
    label: "Fotoğraflar",
    title: "Etkinlik albümlerine göz at",
    description: "Gönüllülerin paylaştığı fotoğrafları etkinliklere göre düzenlenmiş albümlerde gör.",
    action: "Albümleri aç",
  },
];

export function PlatformHub() {
  const { locale } = usePreferences();
  const en = locale === "en";

  return (
    <>
      <section className="product-hero campus-plus-hero">
        <div>
          <p className="eyebrow">
            <Sparkles aria-hidden="true" size={16} /> Kampüs yaşam merkezi
          </p>
          <h1>{en ? "Do more on campus." : "Kampüste yap, keşfet, yararlan."}</h1>
          <p>
            {en
              ? "Explore the SKS calendar, student communities, campus map and event photo albums."
              : "SKS takvimini, öğrenci topluluklarını, kampüs haritasını ve etkinlik albümlerini tek yerden keşfet."}
          </p>
          <div className="product-hero-actions">
            <Link className="primary-button" href="#olanaklar">
              Kampüste neler var? <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <Link className="secondary-button" href="#akilli-oneriler">
              Etkinlik önerileri
            </Link>
          </div>
        </div>
        <div className="product-orbit" aria-label="Kampüs+ olanakları">
          <span className="orbit-core"><Sparkles aria-hidden="true" /><strong>Kampüs+</strong></span>
          <span className="orbit-item orbit-1"><MapPin aria-hidden="true" /> Yakınımda</span>
          <span className="orbit-item orbit-2"><UsersRound aria-hidden="true" /> Topluluklar</span>
          <span className="orbit-item orbit-3"><Images aria-hidden="true" /> Albümler</span>
          <span className="orbit-item orbit-4"><CalendarDays aria-hidden="true" /> Takvim</span>
        </div>
      </section>

      <section className="product-section campus-benefits-section" id="olanaklar">
        <div className="product-section-heading">
          <div>
            <p className="eyebrow">Kampüs senin için burada</p>
            <h2>Bugün ne yapmak istersin?</h2>
          </div>
          <p>Resmî etkinlikleri ve toplulukları incele; kampüs haritasını ve fotoğraf albümlerini aç.</p>
        </div>
        <div className="campus-benefit-grid">
          {campusBenefits.map(({ href, icon: Icon, label, title, description, action }) => (
            <Link
              className="campus-benefit-card paper-card"
              href={href}
              key={href}
            >
              <span className="campus-benefit-icon"><Icon aria-hidden="true" /></span>
              <p className="campus-benefit-label">{label}</p>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="campus-benefit-action">{action} <ArrowRight aria-hidden="true" size={17} /></span>
            </Link>
          ))}
        </div>
      </section>

      <AiEventMatches />
      <AiGoodnessAssistant />
    </>
  );
}
