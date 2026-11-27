"use client";

import { usePathname } from "next/navigation";
import {
  ExternalLink,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Printer,
} from "lucide-react";
import Link from "next/link";

const socialLinks = [
  {
    label: "Facebook",
    mark: "f",
    href: "https://www.facebook.com/RizeRTEUniversite/",
  },
  {
    label: "X",
    mark: "X",
    href: "https://twitter.com/RTEUniversite",
  },
  {
    label: "Instagram",
    mark: "◎",
    href: "https://www.instagram.com/rte_universitesi/",
  },
  {
    label: "YouTube",
    mark: "▶",
    href: "https://www.youtube.com/channel/UC7qwG2FA7p1wau7pbObWEOA",
  },
  {
    label: "LinkedIn",
    mark: "in",
    href: "https://www.linkedin.com/school/rteuniversitesi",
  },
  {
    label: "RTEÜ ana sayfa",
    mark: "R",
    href: "https://www.erdogan.edu.tr/",
  },
];

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/giris") return null;
  return (
    <footer className="institutional-footer">
      <div className="institutional-footer-inner">
        <div className="institutional-footer-top">
          <section
            className="institutional-contact-panel"
            aria-labelledby="footer-contact-title"
          >
            <h2 id="footer-contact-title" className="footer-section-title">
              Üniversite iletişim bilgileri
            </h2>
            <div className="institutional-contact-grid">
              <div className="institutional-contact-card">
                <span className="institutional-contact-icon">
                  <Phone aria-hidden="true" size={22} />
                </span>
                <div>
                  <strong>Telefon</strong>
                  <p>
                    <a href="tel:4440199">444 01 99</a>
                    <span> veya </span>
                    <a href="tel:+904642236126">+90 (464) 223 61 26</a>
                  </p>
                </div>
              </div>

              <div className="institutional-contact-card">
                <span className="institutional-contact-icon">
                  <Printer aria-hidden="true" size={22} />
                </span>
                <div>
                  <strong>Faks</strong>
                  <p>+90 (464) 223 53 76</p>
                </div>
              </div>

              <div className="institutional-contact-card">
                <span className="institutional-contact-icon">
                  <Mail aria-hidden="true" size={22} />
                </span>
                <div>
                  <strong>E-posta</strong>
                  <p>
                    <a href="mailto:genel.sekreter@erdogan.edu.tr">
                      genel.sekreter@erdogan.edu.tr
                    </a>
                  </p>
                </div>
              </div>

              <a
                className="institutional-contact-card institutional-contact-link"
                href="https://eimer.erdogan.edu.tr/"
                target="_blank"
                rel="noreferrer"
              >
                <span className="institutional-contact-icon">
                  <MessageSquareText aria-hidden="true" size={22} />
                </span>
                <div>
                  <strong>E-İMER</strong>
                  <p>Paydaş Geri Bildirim Sistemi</p>
                </div>
                <ExternalLink aria-hidden="true" size={15} />
              </a>
            </div>

            <div className="institutional-address">
              <MapPin aria-hidden="true" size={20} />
              <div>
                <strong>Yazışma adresi</strong>
                <p>
                  Recep Tayyip Erdoğan Üniversitesi Zihni Derin Yerleşkesi —
                  Fener Mahallesi Atatürk Caddesi 53100 Merkez/RİZE
                </p>
              </div>
            </div>
          </section>

          <section className="institutional-footer-message">
            <p className="footer-eyebrow">Kampüs Gönüllülük</p>
            <h2>Kampüste gönüllülüğün güvenilir buluşma noktası.</h2>
            <p>
              Etkinlikleri keşfetmek, başvuru sürecini takip etmek ve
              gönüllülük saatlerini kayıt altına almak için{" "}
              <Link href="/etkinlikler">güncel gönüllülük fırsatlarını</Link>{" "}
              inceleyebilirsiniz.
            </p>
            <p>
              Öneri, erişilebilirlik ihtiyacı veya organizatör geri bildirimi
              için{" "}
              <Link href="/profil">profilindeki değerlendirme alanını</Link>{" "}
              ya da{" "}
              <a
                href="https://eimer.erdogan.edu.tr/"
                target="_blank"
                rel="noreferrer"
              >
                E-İMER sistemini
              </a>{" "}
              kullanabilirsiniz.
            </p>
          </section>
        </div>

        <div className="institutional-footer-bottom">
          <nav
            className="institutional-socials"
            aria-label="RTEÜ sosyal medya hesapları"
          >
            {socialLinks.map((social) => (
              <a
                href={social.href}
                aria-label={social.label}
                title={social.label}
                target="_blank"
                rel="noreferrer"
                key={social.label}
              >
                {social.mark}
              </a>
            ))}
          </nav>
          <p>© 2026 Recep Tayyip Erdoğan Üniversitesi · Kampüs Gönüllülük</p>
        </div>

        <nav className="institutional-legal" aria-label="Yasal bilgilendirme">
          <a
            href="https://erdogan.edu.tr/WebSite/Contents.aspx?LangID=1&PageID=7741"
            target="_blank"
            rel="noreferrer"
          >
            Erişilebilirlik Beyanı
          </a>
          <a
            href="https://erdogan.edu.tr/WebSite/Contents.aspx?LangID=1&PageID=6281"
            target="_blank"
            rel="noreferrer"
          >
            KVKK Politikası
          </a>
        </nav>
      </div>
    </footer>
  );
}
