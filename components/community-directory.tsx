"use client";

import { BadgeCheck, ExternalLink, Search } from "lucide-react";
import { useMemo, useState } from "react";
import {
  rteuCommunities,
  rteuCommunitySource,
} from "@/lib/rteu-communities";

function initialOf(name: string) {
  const initial = name.charAt(0).toLocaleUpperCase("tr-TR");
  return /\p{L}/u.test(initial) ? initial : "#";
}

export function CommunityDirectory() {
  const [query, setQuery] = useState("");
  const [initial, setInitial] = useState("Tümü");
  const initials = useMemo(
    () => ["Tümü", ...Array.from(new Set(rteuCommunities.map((item) => initialOf(item.ad))))],
    [],
  );
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");
    return rteuCommunities.filter(
      (item) =>
        (initial === "Tümü" || initialOf(item.ad) === initial) &&
        item.ad.toLocaleLowerCase("tr-TR").includes(normalizedQuery),
    );
  }, [initial, query]);

  return (
    <section className="community-directory" aria-labelledby="community-directory-heading">
      <div className="community-directory-heading">
        <div>
          <p className="eyebrow">RTEÜ topluluk dizini</p>
          <h2 id="community-directory-heading">332 topluluk, tek yerde.</h2>
          <p>İlgi duyduğun topluluğu ara, resmi sayfasını aç ve kampüsteki yerini bul.</p>
        </div>
        <a href={rteuCommunitySource} target="_blank" rel="noreferrer">
          RTEÜ iletişim listesi <ExternalLink aria-hidden="true" size={16} />
        </a>
      </div>

      <div className="community-search paper-card">
        <Search aria-hidden="true" size={20} />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Topluluk adı ara"
          aria-label="Topluluk adı ara"
        />
        <strong>{filtered.length}</strong>
        <span>sonuç</span>
      </div>

      <div className="community-initials" aria-label="Baş harfe göre filtrele">
        {initials.map((item) => (
          <button
            className={initial === item ? "is-active" : ""}
            type="button"
            key={item}
            onClick={() => setInitial(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="community-directory-grid" aria-live="polite">
        {filtered.map((community) => (
          <article className="community-directory-card paper-card" key={community.sira}>
            <span className="community-number">{String(community.sira).padStart(3, "0")}</span>
            <div>
              <p>RTEÜ onaylı topluluk</p>
              <h3 data-no-translate>{community.ad}</h3>
            </div>
            <BadgeCheck aria-label="Doğrulanmış topluluk" />
            {community.url ? (
              <a href={community.url} target="_blank" rel="noreferrer" aria-label={`${community.ad} resmi sayfasını aç`}>
                Resmi sayfa <ExternalLink aria-hidden="true" size={14} />
              </a>
            ) : (
              <span className="community-no-link">İletişim listesinde</span>
            )}
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="community-empty paper-card">
          <Search aria-hidden="true" />
          <h3>Bu aramayla eşleşen topluluk yok.</h3>
          <button type="button" onClick={() => { setQuery(""); setInitial("Tümü"); }}>
            Filtreleri temizle
          </button>
        </div>
      )}
    </section>
  );
}
