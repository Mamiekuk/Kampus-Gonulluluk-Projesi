"use client";

import {
  CheckCircle2,
  LockKeyhole,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { SiteHeader } from "@/components/site-header";
import { ApplicationHistory } from "@/components/profile/application-history";
import { InterestMultiSelect } from "@/components/profile/interest-multi-select";

export default function ProfilePage() {
  const [toast, setToast] = useState("");

  function savedInterest(count: number) {
    setToast(
      `${count} ilgi alanı kaydedildi. Etkinlik önerilerin yeniden hesaplandı.`,
    );
    window.setTimeout(() => setToast(""), 4200);
  }

  return (
    <main>
      <SiteHeader />
      <div className="profile-shell">
        <section className="profile-intro">
          <div className="profile-monogram">EY</div>
          <div>
            <p className="eyebrow">Öğrenci profili</p>
            <h1>Merhaba, Elif.</h1>
            <p>
              İlgi alanlarını güncel tut, sana en uygun etkinlikleri birlikte
              bulalım.
            </p>
          </div>
          <dl>
            <div>
              <dt>Aktif başvuru</dt>
              <dd>2</dd>
            </div>
            <div>
              <dt>Tamamlanan</dt>
              <dd>7</dd>
            </div>
            <div>
              <dt>Gönüllülük saati</dt>
              <dd>46</dd>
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
                <input value="2022101042" readOnly aria-readonly="true" />
              </label>
              <label>
                Bölüm
                <input
                  value="Bilgisayar Mühendisliği"
                  readOnly
                  aria-readonly="true"
                />
              </label>
              <label>
                E-posta adresi
                <input
                  value="elif.yilmaz@ogr.edu.tr"
                  readOnly
                  aria-readonly="true"
                />
              </label>
            </div>
            <p className="panel-footnote">
              Bu bilgiler üniversite öğrenci bilgi sisteminden alınır. Bir hata
              görüyorsan Öğrenci İşleri ile iletişime geçebilirsin.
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
            <InterestMultiSelect onSaved={savedInterest} />
          </article>
        </section>

        <section className="applications-section" id="basvurular">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Başvurularım</p>
              <h2>Gönüllülük yolculuğun</h2>
            </div>
            <span className="live-label">
              <i />
              Durumlar canlı güncellenir
            </span>
          </div>
          <ApplicationHistory />
        </section>
      </div>

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 aria-hidden="true" size={19} />
          {toast}
        </div>
      )}
    </main>
  );
}
