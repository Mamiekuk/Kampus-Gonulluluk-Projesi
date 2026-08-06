"use client";

import {
  Accessibility,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Database,
  GraduationCap,
  Languages,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  UsersRound,
  WandSparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { usePreferences } from "@/components/ui-preferences";
import { requestAi, type EventDraft } from "@/lib/ai-client";
import { entities, productFlows, roadmap, roleMatrix, roles } from "@/lib/platform-data";

export function PlatformHub() {
  const { locale } = usePreferences();
  const [activeRole, setActiveRole] = useState<(typeof roles)[number]["id"]>("ogrenci");
  const [keywords, setKeywords] = useState("çevre, takım çalışması, hafta sonu");
  const [draft, setDraft] = useState<EventDraft | null>(null);
  const [draftBusy, setDraftBusy] = useState(false);
  const [draftError, setDraftError] = useState("");
  const selectedRole = roles.find((role) => role.id === activeRole) ?? roles[0];
  const en = locale === "en";

  async function generateDraft() {
    setDraftBusy(true);
    setDraft(null);
    setDraftError("");
    try {
      setDraft(await requestAi<EventDraft>("event_draft", { keywords }));
    } catch (error) {
      setDraftError(error instanceof Error ? error.message : "Taslak oluşturulamadı.");
    } finally {
      setDraftBusy(false);
    }
  }

  return (
    <>
      <section className="product-hero">
        <div>
          <p className="eyebrow"><Sparkles aria-hidden="true" size={16} /> Kampüs+ ürün sistemi</p>
          <h1>{en ? "One platform. Every kind act." : "Tek platform. Her iyilik hâli."}</h1>
          <p>
            {en
              ? "AI matching, academic credit, community competition, rewards and inclusive participation—connected end to end."
              : "AI eşleştirme, akademik kredi, kampüs rekabeti, ödüller ve erişilebilir katılım; uçtan uca birbirine bağlı."}
          </p>
          <div className="product-hero-actions">
            <Link className="primary-button" href="/etkinlikler">Fırsatları keşfet <ArrowRight aria-hidden="true" size={18} /></Link>
            <Link className="secondary-button" href="/etkinlikler/yeni">AI ile etkinlik oluştur</Link>
          </div>
        </div>
        <div className="product-orbit" aria-label="Platform modülleri">
          <span className="orbit-core"><Sparkles aria-hidden="true" /><strong>Kampüs+</strong></span>
          <span className="orbit-item orbit-1"><BrainCircuit aria-hidden="true" /> AI</span>
          <span className="orbit-item orbit-2"><GraduationCap aria-hidden="true" /> AKTS</span>
          <span className="orbit-item orbit-3"><UsersRound aria-hidden="true" /> Topluluk</span>
          <span className="orbit-item orbit-4"><Accessibility aria-hidden="true" /> Erişim</span>
        </div>
      </section>

      <section className="product-section" id="roller">
        <div className="product-section-heading">
          <div><p className="eyebrow">Rol tabanlı deneyim</p><h2>Dört rol, net sorumluluklar</h2></div>
          <p>Her kullanıcı yalnızca ihtiyaç duyduğu araçları ve verileri görür.</p>
        </div>
        <div className="role-tabs" role="tablist" aria-label="Kullanıcı rolleri">
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              role="tab"
              aria-selected={activeRole === role.id}
              className={activeRole === role.id ? "is-active" : ""}
              onClick={() => setActiveRole(role.id)}
            >
              {role.ad}
            </button>
          ))}
        </div>
        <article className="role-detail paper-card" role="tabpanel">
          <span className="role-monogram">{selectedRole.ad.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span>
          <div><p className="eyebrow">Aktif rol</p><h3>{selectedRole.ad}</h3><p>{selectedRole.aciklama}</p></div>
          <ul>{selectedRole.yetkiler.map((item) => <li key={item}><CheckCircle2 aria-hidden="true" size={16} />{item}</li>)}</ul>
        </article>
      </section>

      <section className="product-section" id="ai">
        <div className="product-section-heading">
          <div><p className="eyebrow">Yapay zekâ yardımcıları</p><h2>Karar verirken yanında</h2></div>
          <p>İnsan kararını değiştirmez; hazırlık süresini kısaltır ve niteliği artırır.</p>
        </div>
        <div className="ai-lab-grid">
          <article className="ai-lab-card paper-card">
            <span className="feature-icon blue"><BrainCircuit aria-hidden="true" /></span>
            <p className="eyebrow">Akıllı eşleştirme</p>
            <h3>Haftalık 3 kişisel öneri</h3>
            <div className="ai-profile-row"><span>Bilgisayar Müh.</span><span>Çarşamba & Cuma</span><span>Teknoloji</span></div>
            <div className="ai-result"><strong>%96 eşleşme</strong><span>Yapay Zekâ ile İyilik Hackathonu</span></div>
          </article>
          <article className="ai-lab-card paper-card">
            <span className="feature-icon coral"><WandSparkles aria-hidden="true" /></span>
            <p className="eyebrow">Otomatik etkinlik taslağı</p>
            <h3>Anahtar kelimelerden taslak</h3>
            <label htmlFor="draft-keywords">Anahtar kelimeler</label>
            <textarea id="draft-keywords" rows={3} value={keywords} onChange={(event) => { setKeywords(event.target.value); setDraft(null); setDraftError(""); }} />
            <button className="primary-button compact-button" type="button" disabled={draftBusy} onClick={() => void generateDraft()}><Sparkles aria-hidden="true" size={16} /> {draftBusy ? "Qwen hazırlıyor…" : "Taslak oluştur"}</button>
            {draft && (
              <div className="generated-draft" role="status">
                <strong>{draft.title}</strong>
                <p>{draft.description}</p>
                <span>{draft.tags.map((tag) => `#${tag.replaceAll(" ", "")}`).join(" ")}</span>
              </div>
            )}
            {draftError && <p className="ai-inline-error" role="alert">{draftError}</p>}
          </article>
          <article className="ai-lab-card paper-card">
            <span className="feature-icon sage"><Sparkles aria-hidden="true" /></span>
            <p className="eyebrow">Motivasyon yazarı</p>
            <h3>Başvurunu daha güçlü anlat</h3>
            <p>Somut katkı, ilgili deneyim ve öğrenme hedefi eksiklerini işaretler; son karar her zaman öğrencidedir.</p>
            <Link className="text-link" href="/etkinlikler/yapay-zeka-ile-iyilik-hackathonu">Başvuruda dene <ArrowRight aria-hidden="true" size={17} /></Link>
          </article>
        </div>
      </section>

      <section className="product-section" id="akademik">
        <div className="product-section-heading">
          <div><p className="eyebrow">Yetkilendirme matrisi</p><h2>Kim, neyi yönetir?</h2></div>
          <Link className="text-link" href="/akademik">Akademik paneli aç <ArrowRight aria-hidden="true" size={17} /></Link>
        </div>
        <div className="matrix-wrap paper-card">
          <table>
            <thead><tr><th>Yetki / işlem</th><th>Öğrenci</th><th>Organizatör</th><th>Akademik</th><th>Admin</th></tr></thead>
            <tbody>{roleMatrix.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={cell}>{index === 0 ? <strong>{cell}</strong> : cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="product-section">
        <div className="product-section-heading">
          <div><p className="eyebrow">Ana kullanıcı akışı</p><h2>Keşiften resmî rapora</h2></div>
          <p>Her adım bir sonrakinin güvenilir verisini üretir.</p>
        </div>
        <ol className="flow-grid">{productFlows.map((flow) => <li className="paper-card" key={flow.no}><span>{flow.no}</span><h3>{flow.title}</h3><p>{flow.text}</p></li>)}</ol>
      </section>

      <section className="product-section data-model-section">
        <div className="product-section-heading">
          <div><p className="eyebrow">Veri modeli</p><h2>Tek doğruluk kaynağı</h2></div>
          <Database aria-hidden="true" size={38} />
        </div>
        <div className="entity-cloud">{entities.map((entity) => <span key={entity}>{entity}</span>)}</div>
        <p className="data-note"><ShieldCheck aria-hidden="true" size={17} /> Yapısal kayıtlar D1’de; fotoğraf, video ve belgeler R2’de saklanır. Kimlik ve rol kontrolleri sunucu tarafında yapılır.</p>
      </section>

      <section className="product-section">
        <div className="product-section-heading">
          <div><p className="eyebrow">Öncelikli kapsam</p><h2>MVP’den kampüs ağına</h2></div>
          <LayoutGrid aria-hidden="true" size={38} />
        </div>
        <div className="roadmap-grid">{roadmap.map((phase) => <article className="roadmap-card paper-card" key={phase.faz}><span>{phase.durum}</span><h3>{phase.faz}</h3><ul>{phase.items.map((item) => <li key={item}>{item}</li>)}</ul></article>)}</div>
      </section>

      <section className="product-section inclusion-band">
        <div><Languages aria-hidden="true" /><p className="eyebrow">TR / EN</p><h2>Uluslararası öğrenciler için iki dilli arayüz</h2><p>Üst menüdeki dil düğmesi ana deneyimi Türkçe ve İngilizce arasında değiştirir.</p></div>
        <div><Accessibility aria-hidden="true" /><p className="eyebrow">Erişilebilir gönüllülük</p><h2>Herkes için katılım seçenekleri</h2><p>Çevrim içi görev, sesli kitap ve erişilebilir mekân filtreleriyle uygun fırsatlar öne çıkar.</p></div>
      </section>
    </>
  );
}
