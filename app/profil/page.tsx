import { LockKeyhole, Sparkles, UserRound } from "lucide-react";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { SiteHeader } from "@/components/site-header";
import { ApplicationHistory } from "@/components/profile/application-history";
import { InterestMultiSelect } from "@/components/profile/interest-multi-select";
import { EventFeedback } from "@/components/profile/event-feedback";
import { SkillInsights } from "@/components/profile/skill-insights";
import { AktsCreditReport } from "@/components/profile/akts-credit-report";

export const dynamic = "force-dynamic";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "ÖG";
  return parts.slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase("tr-TR");
}

export default async function ProfilePage() {
  const user = await getChatGPTUser();
  const fullName = user?.fullName ?? "Yeni Öğrenci";
  const firstName = fullName.split(/\s+/)[0] || "öğrenci";
  const reportStudentName = user?.fullName ?? user?.displayName ?? user?.email ?? "Öğrenci";

  return (
    <main>
      <SiteHeader />
      <div className="profile-shell">
        <section className="profile-intro">
          <div className="profile-monogram">{getInitials(fullName)}</div>
          <div>
            <p className="eyebrow">Öğrenci profili</p>
            <h1>Merhaba, {firstName}.</h1>
            <p>
              Bu yeni profil temiz bir başlangıçla hazırlandı. İlgi alanlarını
              seçerek kişisel önerilerini oluşturmaya başlayabilirsin.
            </p>
          </div>
          <dl aria-label="Gönüllülük özeti">
            <div>
              <dt>Aktif başvuru</dt>
              <dd>0</dd>
            </div>
            <div>
              <dt>Tamamlanan</dt>
              <dd>0</dd>
            </div>
            <div>
              <dt>Gönüllülük saati</dt>
              <dd>0</dd>
            </div>
          </dl>
        </section>

        <section className="profile-grid">
          <article className="profile-panel paper-card">
            <div className="panel-title">
              <span className="panel-icon">
                <UserRound aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow">Temel bilgiler</p>
                <h2>Öğrenci kaydın</h2>
              </div>
              <span className="locked-label">
                <LockKeyhole aria-hidden="true" size={14} />
                Salt okunur
              </span>
            </div>
            <div className="readonly-grid">
              <label>
                Öğrenci numarası
                <input value="Üniversite kaydı bekleniyor" readOnly aria-readonly="true" />
              </label>
              <label>
                Bölüm
                <input value="Henüz eşleştirilmedi" readOnly aria-readonly="true" />
              </label>
              <label>
                E-posta adresi
                <input
                  value={user?.email ?? "Öğrenci hesabıyla giriş yapmalısın"}
                  readOnly
                  aria-readonly="true"
                />
              </label>
            </div>
            <p className="panel-footnote">
              Öğrenci numarası ve bölüm bilgisi, üniversite kaydın doğrulandığında
              otomatik olarak burada görünecek.
            </p>
          </article>

          <article className="profile-panel interests-panel paper-card">
            <div className="panel-title">
              <span className="panel-icon sage">
                <Sparkles aria-hidden="true" />
              </span>
              <div>
                <p className="eyebrow">Kişiselleştirme</p>
                <h2>İlgi alanların</h2>
              </div>
            </div>
            <p className="panel-description">
              Birden fazla alan seçebilirsin. Kaydettiğinde ana sayfadaki
              öneriler anında güncellenir.
            </p>
            <InterestMultiSelect />
          </article>
        </section>

        <AktsCreditReport studentName={reportStudentName} />

        <section className="applications-section" id="basvurular">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Başvurularım</p>
              <h2>Gönüllülük yolculuğun</h2>
            </div>
          </div>
          <ApplicationHistory />
        </section>

        <section className="profile-growth-grid">
          <EventFeedback />
          <SkillInsights />
        </section>
      </div>
    </main>
  );
}
