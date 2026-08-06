import type { Metadata } from "next";
import { Clock3, Images, Play, Upload } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SocialShareButtons } from "@/components/social-share-buttons";
import { stories } from "@/lib/platform-data";
import { CampusFeed } from "@/components/campus-feed";

export const metadata: Metadata = { title: "Kampüs Hikâyeleri & Albüm" };

const albums = [
  {
    name: "Hackathon 2026",
    count: 48,
    description: "Sosyal fayda için geliştirilen çözümlerle tamamladığımız kampüs hackathonu.",
  },
  {
    name: "Kıyı Dayanışması",
    count: 76,
    description: "Kıyı temizliği ve atık farkındalığı için omuz omuza verdiğimiz gönüllülük projesi.",
  },
  {
    name: "Çocuklar İçin Kodlama",
    count: 32,
    description: "Çocukları yaratıcı teknolojiyle buluşturan gönüllü eğitim programı.",
  },
];

export default function StoriesPage() {
  return (
    <main>
      <SiteHeader />
      <div className="feature-page-shell">
        <section className="stories-hero">
          <div>
            <p className="eyebrow">
              <Images aria-hidden="true" size={16} /> Kampüs hikâyeleri
            </p>
            <h1>İyiliğin en canlı hâli.</h1>
            <p>
              Etkinlik gününden 24 saatlik paylaşımları izle; tamamlanan
              etkinliklerin albümlerini keşfet ve projeni sosyal ağlarında paylaş.
            </p>
          </div>
          <button className="primary-button" type="button">
            <Upload aria-hidden="true" size={17} /> Hikâye ekle
          </button>
        </section>

        <section className="story-row" aria-label="Aktif hikâyeler">
          {stories.map((story, index) => (
            <article className={`story-card story-${index + 1}`} key={story.ad}>
              <div className="story-progress"><i /></div>
              <span className="story-play"><Play aria-hidden="true" /></span>
              <div>
                <small>{story.kulup}</small>
                <h2>{story.ad}</h2>
                <p>{story.vurgu}</p>
                <span><Clock3 aria-hidden="true" size={14} /> {story.sure} sonra kalkar</span>
              </div>
            </article>
          ))}
        </section>

        <CampusFeed />

        <section className="album-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Tamamlanan projeler</p>
              <h2>Etkinlik albümleri</h2>
            </div>
            <p className="album-note">
              Projeni tek dokunuşla LinkedIn’de paylaş veya Instagram Story
              görselini telefonunun paylaşım menüsüne gönder.
            </p>
          </div>
          <div className="album-grid">
            {albums.map((album, index) => (
              <article className="album-card paper-card" key={album.name}>
                <div className={`album-collage album-${index + 1}`}>
                  <span>{album.count} fotoğraf</span>
                </div>
                <div>
                  <p>2026 Kampüs Arşivi</p>
                  <h3>{album.name}</h3>
                  <p className="album-description">{album.description}</p>
                  <button className="secondary-button" type="button">Albümü aç</button>
                  <SocialShareButtons
                    kind="project"
                    title={album.name}
                    description={album.description}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
