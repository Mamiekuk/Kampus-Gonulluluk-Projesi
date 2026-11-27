"use client";

import { Award, Check, Coffee, Gift, LockKeyhole, NotebookPen, Dumbbell, Sparkles, CircleDot } from "lucide-react";
import { useEffect, useState } from "react";
import { calculatePoints, testProjects } from "@/lib/points";
import { rewards } from "@/lib/platform-data";

const earnedBadges = [
  {
    name: "İlk Adım",
    description: "İlk doğrulanmış gönüllülük etkinliğini başarıyla tamamladım.",
  },
  {
    name: "Dayanışma Elçisi",
    description: "Kampüs dayanışma projelerinde aktif sorumluluk üstlendim.",
  },
  {
    name: "Sürdürülebilir Kampüs",
    description: "Çevresel etki odaklı bir gönüllülük projesine katkı sundum.",
  },
];

const rewardIcons = {
  coffee: Coffee,
  stationery: NotebookPen,
  padel: CircleDot,
  gym: Dumbbell,
} as const;

type RewardsMarketProps = {
  embedded?: boolean;
};

export function RewardsMarket({ embedded = false }: RewardsMarketProps) {
  const [balance, setBalance] = useState<number | null>(null);
  const [claimed, setClaimed] = useState<string[]>([]);
  const [isTest, setIsTest] = useState(false);
  const [history, setHistory] = useState<Array<{id:string;puan:number;aciklama:string;referans_id:string}>>([]);
  const [coupons, setCoupons] = useState<Array<{odul_id:string;kupon_kodu:string}>>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function refresh() {
    const response = await fetch("/api/puanlar", { cache: "no-store" });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message);
    setBalance(data.balance); setIsTest(data.isTest); setHistory(data.history); setCoupons(data.claims);
    setClaimed(data.claims.map((c: {odul_id:string}) => c.odul_id.replace(/^(test|live):/, "")));
  }
  useEffect(() => {
    const timer = window.setTimeout(() => void refresh().catch(e => setMessage(e.message)), 0);
    return () => window.clearTimeout(timer);
  }, []);
  async function transact(body: Record<string, string>) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/puanlar", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message);
      setMessage(result.message); await refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "İşlem tamamlanamadı."); }
    finally { setBusy(false); }
  }

  function claim(id: string, points: number) {
    if (!isTest || balance === null || balance < points || claimed.includes(id)) return;
    void transact({ action: "claim", rewardId: id });
  }

  return (
    <div className={embedded ? "embedded-rewards" : undefined} id={embedded ? "oduller" : undefined}>
      <section className="rewards-hero">
        <div>
          <p className="eyebrow"><Sparkles aria-hidden="true" size={16} /> {embedded ? "Kampüs+ avantajları" : "İyilik puanı marketi"}</p>
          <h1>İyiliğin, kampüste karşılık bulsun.</h1>
          <p>
            Doğrulanan gönüllülük süresi puana dönüşür. Aşağıdaki ödül vitrini
            örnektir; kupon akışı yalnızca test hesabıyla denenebilir.
          </p>
        </div>
        <div className="points-wallet paper-card">
          <span>Güncel bakiyen</span>
          <strong>{balance === null ? "—" : balance.toLocaleString("tr-TR")}</strong>
          <small>Kampüs Puanı</small>
          <div><Gift aria-hidden="true" /> Onaylanan katılımlarından hesaplanır</div>
        </div>
      </section>

      <section className="paper-card points-explainer">
        <h2>Katkına göre puan kazan</h2>
        <p>Onaylanan saat × zorluk puanı. Kolay: 100, orta: 150, zor: 200 puan/saat.</p>
        <p>4 saatlik bir projede: kolay 400, orta 600, zor 800 puan. Hazırlık, uzmanlık ve sorumluluk arttıkça puan artar. Aynı katılım iki kez sayılmaz.</p>
        {isTest && <div>
          <h3>Test hesabı · Puan kazanımını dene</h3>
          <p>Bu örnekler yalnızca test bakiyeni etkiler. Test kuponları gerçek rezervasyon veya kullanım hakkı vermez.</p>
          <div className="points-test-actions">{testProjects.map(p => <button className="secondary-button" type="button" disabled={busy || history.some(h => h.referans_id === p.id)} key={p.id} onClick={() => transact({ action: "test-complete", projectId: p.id })}>{p.name} · 8 saat · +{calculatePoints(p.minutes,p.difficulty)} puan</button>)}</div>
          <button type="button" className="secondary-button" onClick={async () => { const r = await fetch("/api/hesap/cikis", { method: "POST" }); if (r.ok) window.location.assign("/giris"); }}>Test hesabından çıkış</button>
        </div>}
        <p role="status">{message}</p>
        {balance === null && <button className="secondary-button" onClick={() => refresh().catch(e => setMessage(e.message))}>Tekrar yükle</button>}
        {history.length > 0 && <details><summary>Puan hareketlerim</summary><ul>{history.map(h => <li key={h.id}>{h.aciklama} · {h.puan > 0 ? "+" : ""}{h.puan} puan</li>)}</ul></details>}
        {coupons.length > 0 && <details><summary>Kuponlarım</summary><ul>{coupons.map(c => <li key={c.kupon_kodu}>{rewards.find(r => c.odul_id.endsWith(`:${r.id}`))?.ad}: <code>{c.kupon_kodu}</code></li>)}</ul></details>}
      </section>

      <section className="earned-badges-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Dijital başarı vitrini</p>
            <h2>Örnek rozetler</h2>
          </div>
          <p className="earned-badges-note">
            Bu rozetler tanıtım amaçlıdır; hesabına kazanılmış olarak işlenmez.
          </p>
        </div>
        <div className="earned-badge-grid">
          {earnedBadges.map((badge, index) => (
            <article className={`earned-badge-card badge-${index + 1} paper-card`} key={badge.name}>
              <span className="earned-badge-icon"><Award aria-hidden="true" /></span>
              <p>Örnek rozet</p>
              <h3>{badge.name}</h3>
              <p>{badge.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="market-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Ödül vitrini</p>
            <h2>Puanını deneyime dönüştür</h2>
          </div>
          <span className="secure-note"><LockKeyhole aria-hidden="true" size={16} /> Yalnızca test kuponu</span>
        </div>
        <div className="reward-grid">
          {rewards.map((reward) => {
            const isClaimed = claimed.includes(reward.id);
            const canClaim = isTest && balance !== null && balance >= reward.puan && !isClaimed && !busy;
            const RewardIcon = rewardIcons[reward.id];
            return (
              <article className="reward-card paper-card" key={reward.id}>
                <div className={`reward-art reward-art-${reward.id}`}><RewardIcon aria-hidden="true" /><span>{reward.kategori}</span></div>
                <div className="reward-body">
                  <p>{reward.sponsor}</p>
                  <h3>{reward.ad}</h3>
                  <div><strong>{reward.puan} puan</strong><span>{reward.stok} adet kaldı</span></div>
                  <button
                    className={canClaim ? "primary-button" : "secondary-button"}
                    type="button"
                    disabled={!canClaim}
                    onClick={() => claim(reward.id, reward.puan)}
                  >
                    {isClaimed ? (
                      <><Check aria-hidden="true" size={17} /> Kupon alındı</>
                    ) : !isTest ? (
                      "Örnek ödül"
                    ) : balance === null || balance < reward.puan ? (
                      "Puan yetersiz"
                    ) : (
                      "Kuponu al"
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
