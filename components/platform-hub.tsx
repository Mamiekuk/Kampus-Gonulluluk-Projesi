"use client";

import {
  Accessibility,
  ArrowRight,
  Building2,
  CalendarDays,
  Gift,
  GraduationCap,
  HeartHandshake,
  Images,
  MapPin,
  Navigation,
  Sparkles,
  UsersRound,
} from "lucide-react";
import Link from "next/link";
import { RewardsMarket } from "@/components/rewards-market";
import { usePreferences } from "@/components/ui-preferences";

const campusBenefits = [
  {
    href: "/etkinlikler",
    icon: CalendarDays,
    label: "Katıl",
    title: "Etkinlikleri keşfet",
    description: "İlgi alanına ve programına uyan gönüllülük fırsatlarını bul, tek adımda başvur.",
    action: "Fırsatlara bak",
  },
  {
    href: "/kulupler",
    icon: Building2,
    label: "Topluluğunu bul",
    title: "Kampüs topluluklarına katıl",
    description: "Onaylı öğrenci topluluklarını tanı, ortak ilgi alanlarına sahip insanlarla buluş.",
    action: "Toplulukları gör",
  },
  {
    href: "/harita",
    icon: MapPin,
    label: "Keşfet",
    title: "Kampüsü kolayca kullan",
    description: "Etkinlik noktalarını haritada bul, yol tarifi al ve birlikte gidecek bir grup seç.",
    action: "Haritayı aç",
  },
  {
    href: "/hikayeler",
    icon: Images,
    label: "Paylaş",
    title: "Kampüs hikâyelerine ortak ol",
    description: "Tamamlanan projeleri gör, gönüllülük anılarını paylaş ve kampüs etkisini görünür kıl.",
    action: "Hikâyeleri keşfet",
  },
  {
    href: "/akademik",
    icon: GraduationCap,
    label: "Belgele",
    title: "Emeğini akademik kazanıma çevir",
    description: "Onaylanan gönüllülük saatlerini, becerilerini ve AKTS sürecini tek yerden takip et.",
    action: "Kazanımlarını gör",
  },
  {
    href: "#oduller",
    icon: Gift,
    label: "Yararlan",
    title: "İyilik puanını kullan",
    description: "Katkılarınla puan ve rozet kazan; puanlarını kampüs içi ayrıcalıklara dönüştür.",
    action: "Ödüllerime git",
    featured: true,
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
              ? "Discover activities, communities, campus services and the rewards you earn—all together in Campus+."
              : "Etkinlikler, topluluklar, kampüs hizmetleri, akademik kazanımlar ve kazandığın ödüller; kampüs yaşamında ihtiyaç duyduğun her şey Kampüs+’ta."}
          </p>
          <div className="product-hero-actions">
            <Link className="primary-button" href="#olanaklar">
              Kampüste neler var? <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <Link className="secondary-button" href="#oduller">
              Puan ve ödüllerim
            </Link>
          </div>
        </div>
        <div className="product-orbit" aria-label="Kampüs+ olanakları">
          <span className="orbit-core"><Sparkles aria-hidden="true" /><strong>Kampüs+</strong></span>
          <span className="orbit-item orbit-1"><MapPin aria-hidden="true" /> Yakınımda</span>
          <span className="orbit-item orbit-2"><UsersRound aria-hidden="true" /> Topluluklar</span>
          <span className="orbit-item orbit-3"><Gift aria-hidden="true" /> Ödüller</span>
          <span className="orbit-item orbit-4"><GraduationCap aria-hidden="true" /> Kazanımlar</span>
        </div>
      </section>

      <section className="product-section campus-benefits-section" id="olanaklar">
        <div className="product-section-heading">
          <div>
            <p className="eyebrow">Kampüs senin için burada</p>
            <h2>Bugün ne yapmak istersin?</h2>
          </div>
          <p>Keşfetmekten katılmaya, emeğini belgelemekten ödülünü kullanmaya kadar kampüs yaşamının bütün olanaklarına ulaş.</p>
        </div>
        <div className="campus-benefit-grid">
          {campusBenefits.map(({ href, icon: Icon, label, title, description, action, featured }) => (
            <Link
              className={`campus-benefit-card paper-card${featured ? " is-featured" : ""}`}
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

      <section className="campus-journey-band" aria-labelledby="campus-journey-title">
        <div>
          <p className="eyebrow">Kampüs+ döngüsü</p>
          <h2 id="campus-journey-title">Katkın kampüste değer kazansın.</h2>
        </div>
        <ol>
          <li><span><Navigation aria-hidden="true" /></span><div><strong>Keşfet</strong><small>Sana uygun fırsatı bul.</small></div></li>
          <li><span><HeartHandshake aria-hidden="true" /></span><div><strong>Katıl</strong><small>Topluluğunla etki yarat.</small></div></li>
          <li><span><Gift aria-hidden="true" /></span><div><strong>Yararlan</strong><small>Puanını kampüs avantajına çevir.</small></div></li>
        </ol>
      </section>

      <RewardsMarket embedded />

      <section className="product-section inclusion-band campus-inclusion-band">
        <div>
          <Accessibility aria-hidden="true" />
          <p className="eyebrow">Erişilebilir kampüs</p>
          <h2>Herkes için katılım seçeneği</h2>
          <p>Çevrim içi görevler ve erişilebilir mekân bilgileriyle sana uygun fırsatı seç.</p>
        </div>
        <div>
          <UsersRound aria-hidden="true" />
          <p className="eyebrow">Birlikte daha kolay</p>
          <h2>Kampüste yalnız değilsin</h2>
          <p>Topluluklar ve birlikte git gruplarıyla yeni insanlarla tanışarak harekete geç.</p>
        </div>
      </section>
    </>
  );
}
