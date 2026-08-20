"use client";

import { Award, Check, Coffee, Gift, LockKeyhole, NotebookPen, PackageOpen, Shirt, Sparkles } from "lucide-react";
import { useState } from "react";
import { rewards } from "@/lib/platform-data";
import { SocialShareButtons } from "@/components/social-share-buttons";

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
  tea: PackageOpen,
  jersey: Shirt,
} as const;

type RewardsMarketProps = {
  embedded?: boolean;
};

export function RewardsMarket({ embedded = false }: RewardsMarketProps) {
  const [balance, setBalance] = useState(1240);
  const [claimed, setClaimed] = useState<string[]>([]);

  function claim(id: string, points: number) {
    if (balance < points || claimed.includes(id)) return;
    setBalance((current) => current - points);
    setClaimed((current) => [...current, id]);
  }

  return (
    <div className={embedded ? "embedded-rewards" : undefined} id={embedded ? "oduller" : undefined}>
      <section className="rewards-hero">
        <div>
          <p className="eyebrow"><Sparkles aria-hidden="true" size={16} /> {embedded ? "Kampüs+ avantajları" : "İyilik puanı marketi"}</p>
          <h1>İyiliğin, kampüste karşılık bulsun.</h1>
          <p>
            Tamamlanan her gönüllülük saati puana dönüşür. Puanlarını yerel
            sponsorların ödüllerinde ve kampüs ayrıcalıklarında güvenle kullan.
          </p>
        </div>
        <div className="points-wallet paper-card">
          <span>Güncel bakiyen</span>
          <strong>{balance.toLocaleString("tr-TR")}</strong>
          <small>Kampüs Puanı</small>
          <div><Gift aria-hidden="true" /> Bu ay +320 puan</div>
        </div>
      </section>

      <section className="earned-badges-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Dijital başarı vitrini</p>
            <h2>Kazanılan rozetler</h2>
          </div>
          <p className="earned-badges-note">
            Rozetini LinkedIn’de duyur veya Instagram Story’ye uygun görselini
            tek dokunuşla paylaş.
          </p>
        </div>
        <div className="earned-badge-grid">
          {earnedBadges.map((badge, index) => (
            <article className={`earned-badge-card badge-${index + 1} paper-card`} key={badge.name}>
              <span className="earned-badge-icon"><Award aria-hidden="true" /></span>
              <p>Kazanıldı · 2026</p>
              <h3>{badge.name}</h3>
              <p>{badge.description}</p>
              <SocialShareButtons
                kind="badge"
                title={badge.name}
                description={badge.description}
              />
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
          <span className="secure-note"><LockKeyhole aria-hidden="true" size={16} /> Tek kullanımlık güvenli kupon</span>
        </div>
        <div className="reward-grid">
          {rewards.map((reward) => {
            const isClaimed = claimed.includes(reward.id);
            const canClaim = balance >= reward.puan && !isClaimed;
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
                    ) : balance < reward.puan ? (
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
