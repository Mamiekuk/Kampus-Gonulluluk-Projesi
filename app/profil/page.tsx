import { LockKeyhole, Sparkles, UserRound } from "lucide-react";
import { redirect } from "next/navigation";
import { requireChatGPTUser } from "@/app/chatgpt-auth";
import { SiteHeader } from "@/components/site-header";
import { InterestMultiSelect } from "@/components/profile/interest-multi-select";
import { EventFeedback } from "@/components/profile/event-feedback";
import { SkillInsights } from "@/components/profile/skill-insights";
import { AktsCreditReport } from "@/components/profile/akts-credit-report";
import { SignOutButton } from "@/components/sign-out-button";
import { loadSocialTranscript } from "@/lib/social-transcript";

export const dynamic = "force-dynamic";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "ÖG";
  return parts.slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase("tr-TR");
}

export default async function ProfilePage() {
  const user = await requireChatGPTUser("/profil");
  if (user.isTest && user.testRole !== "OGRENCI") redirect("/dashboard");
  const fullName = user.fullName ?? user.displayName;
  const firstName = fullName.split(/\s+/)[0] || "öğrenci";
  const reportStudentName = user.fullName ?? user.displayName;
  const transcript = await loadSocialTranscript(user).catch(() => null);
  const formatHours = (minutes: number) => (minutes / 60).toLocaleString("tr-TR", { maximumFractionDigits: 1 });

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
              Önceki platform kayıtlarından doğrulanan katılımını ve sosyal
              transkript hazırlığı için biriken saatlerini buradan takip edebilirsin.
            </p>
            <SignOutButton />
          </div>
          <dl aria-label="Gönüllülük özeti">
            <div>
              <dt>Önceki başvurular</dt>
              <dd>{transcript?.activeApplications ?? "—"}</dd>
            </div>
            <div>
              <dt>Tamamlanan</dt>
              <dd>{transcript?.completedEvents ?? "—"}</dd>
            </div>
            <div>
              <dt>Gönüllülük saati</dt>
              <dd>{transcript ? formatHours(transcript.totalMinutes) : "—"}</dd>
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

        <AktsCreditReport studentName={reportStudentName} transcript={transcript} />

        <section className="profile-growth-grid">
          <EventFeedback />
          <SkillInsights />
        </section>
      </div>
    </main>
  );
}
