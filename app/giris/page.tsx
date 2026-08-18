import {
  ArrowRight,
  BadgeCheck,
  BookOpenCheck,
  GraduationCap,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  chatGPTSignInPath,
  chatGPTSignOutPath,
  getChatGPTUser,
} from "@/app/chatgpt-auth";

export const dynamic = "force-dynamic";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "ÖG";
  return parts.slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase("tr-TR");
}

export default async function StudentLoginPage() {
  const user = await getChatGPTUser();
  const fullName = user?.fullName ?? user?.displayName ?? "Öğrenci hesabı";

  return (
    <main
      id="main-content"
      className="student-login-page"
      data-audio-description
    >
      <p className="audio-description-only">
        Sayfa betimlemesi: Kampüs Gönüllülük öğrenci giriş ekranı. Giriş
        işlemleri sayfanın sol bölümünde; AKTS takibi ve kampüs profili
        özelliklerini özetleyen bilgi kartları sağ bölümde yer alıyor.
      </p>
      <header className="student-login-brandbar">
        <span className="brand brand-lockup">
          <span>Kampüs Gönüllülük</span>
          <Image
            className="rteu-brand-logo"
            src="/rteu-logo-official-horizontal.png"
            alt="Recep Tayyip Erdoğan Üniversitesi"
            width={1632}
            height={593}
            priority
          />
        </span>
        <span>Öğrenci portalı</span>
      </header>
      <section className="student-login-shell">
        <div className="student-login-copy">
          <p className="eyebrow">
            <Sparkles aria-hidden="true" size={16} />
            Öğrenci girişi
          </p>
          <h1>
            Kampüs hesabınla
            <span> iyiliğe giriş yap.</span>
          </h1>
          <p className="student-login-lead">
            Başvurularını, gönüllülük saatlerini ve sana özel fırsatları tek bir
            güvenli öğrenci profilinden yönet.
          </p>

          {user ? (
            <div className="student-account-card">
              <span className="student-account-avatar">{getInitials(fullName)}</span>
              <div>
                <small>Giriş yapılan öğrenci hesabı</small>
                <strong>{fullName}</strong>
                <span>{user.email}</span>
              </div>
              <BadgeCheck aria-label="Doğrulanmış hesap" size={23} />
            </div>
          ) : (
            <div className="student-login-note">
              <ShieldCheck aria-hidden="true" size={20} />
              <p>
                Güvenli giriş ChatGPT hesabın üzerinden yapılır; platform ayrı
                bir parola oluşturmaz veya saklamaz.
              </p>
            </div>
          )}

          <div className="student-login-actions">
            <Link
              className="primary-button"
              href={user ? "/" : chatGPTSignInPath("/")}
            >
              {user ? "Ana sayfaya devam et" : "Öğrenci hesabıyla giriş yap"}
              <ArrowRight aria-hidden="true" size={19} />
            </Link>
            {user && (
              <Link className="student-switch-account" href={chatGPTSignOutPath("/giris")}>
                Başka hesapla giriş yap
              </Link>
            )}
          </div>

          <p className="student-login-privacy">
            Devam ederek yalnızca adın ve e-posta adresinle öğrenci oturumu
            oluşturulmasını kabul edersin.
          </p>
        </div>

        <div className="student-login-visual" aria-label="Öğrenci paneli özeti">
          <span className="login-orbit orbit-one" aria-hidden="true" />
          <span className="login-orbit orbit-two" aria-hidden="true" />
          <div className="login-visual-card login-welcome-card">
            <span className="login-card-icon coral">
              <HeartHandshake aria-hidden="true" size={27} />
            </span>
            <p>Hoş geldin</p>
            <h2>İyilik yolculuğun burada başlıyor.</h2>
            <div className="login-progress" aria-hidden="true"><i /></div>
            <span>Profil kurulumu · 1 / 3</span>
          </div>
          <div className="login-visual-card login-feature-card feature-credit">
            <BookOpenCheck aria-hidden="true" size={21} />
            <div>
              <strong>AKTS takibi</strong>
              <span>Saatlerin kayıt altında</span>
            </div>
          </div>
          <div className="login-visual-card login-feature-card feature-campus">
            <GraduationCap aria-hidden="true" size={21} />
            <div>
              <strong>Kampüs profili</strong>
              <span>Tek hesap, tüm fırsatlar</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
