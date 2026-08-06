"use client";

import { Check, Gift, LockKeyhole, Sparkles, Ticket } from "lucide-react";
import { useState } from "react";
import { rewards } from "@/lib/platform-data";

export function RewardsMarket() {
  const [balance, setBalance] = useState(1240);
  const [claimed, setClaimed] = useState<string[]>([]);

  function claim(id: string, points: number) {
    if (balance < points || claimed.includes(id)) return;
    setBalance((current) => current - points);
    setClaimed((current) => [...current, id]);
  }

  return (
    <>
      <section className="rewards-hero">
        <div><p className="eyebrow"><Sparkles aria-hidden="true" size={16} /> İyilik puanı marketi</p><h1>İyiliğin, kampüste karşılık bulsun.</h1><p>Tamamlanan her gönüllülük saati puana dönüşür. Puanlarını yerel sponsorların ödüllerinde güvenle kullan.</p></div>
        <div className="points-wallet paper-card"><span>Güncel bakiyen</span><strong>{balance.toLocaleString("tr-TR")}</strong><small>Kampüs Puanı</small><div><Gift aria-hidden="true" /> Bu ay +320 puan</div></div>
      </section>
      <section className="market-section">
        <div className="section-heading"><div><p className="eyebrow">Ödül vitrini</p><h2>Puanını deneyime dönüştür</h2></div><span className="secure-note"><LockKeyhole aria-hidden="true" size={16} /> Tek kullanımlık güvenli kupon</span></div>
        <div className="reward-grid">
          {rewards.map((reward) => {
            const isClaimed = claimed.includes(reward.id);
            const canClaim = balance >= reward.puan && !isClaimed;
            return <article className="reward-card paper-card" key={reward.id}>
              <div className="reward-art"><Ticket aria-hidden="true" /><span>{reward.kategori}</span></div>
              <div className="reward-body"><p>{reward.sponsor}</p><h3>{reward.ad}</h3><div><strong>{reward.puan} puan</strong><span>{reward.stok} adet kaldı</span></div><button className={canClaim ? "primary-button" : "secondary-button"} type="button" disabled={!canClaim} onClick={() => claim(reward.id, reward.puan)}>{isClaimed ? <><Check aria-hidden="true" size={17} /> Kupon alındı</> : balance < reward.puan ? "Puan yetersiz" : "Kuponu al"}</button></div>
            </article>;
          })}
        </div>
      </section>
    </>
  );
}
