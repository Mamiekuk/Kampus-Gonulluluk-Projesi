"use client";

import { BadgeCheck, ExternalLink, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  COMMUNITY_REFRESH_MS,
  rteuCommunitySource,
  type RteuCommunity,
} from "@/lib/rteu-communities";

function initialOf(name: string) {
  const initial = name.charAt(0).toLocaleUpperCase("tr-TR");
  return /\p{L}/u.test(initial) ? initial : "#";
}

export function CommunityDirectory() {
  const [query, setQuery] = useState("");
  const [initial, setInitial] = useState("Tümü");
  const [communities, setCommunities] = useState<RteuCommunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stale, setStale] = useState(false);
  const [fetchedAt, setFetchedAt] = useState("");
  const [sourceUpdated, setSourceUpdated] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await fetch("/api/kulupler", { cache: "no-store" });
        const result = await response.json() as {
          success: boolean; data?: RteuCommunity[]; fetchedAt?: string;
          sourceUpdated?: string; stale?: boolean; message?: string;
        };
        if (!response.ok || !result.success) throw new Error(result.message ?? "Topluluk listesi alınamadı.");
        if (!active) return;
        setCommunities(result.data ?? []);
        setFetchedAt(result.fetchedAt ?? "");
        setSourceUpdated(result.sourceUpdated ?? "");
        setStale(result.stale === true);
        setError("");
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "Topluluk listesi alınamadı.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    const timer = window.setInterval(() => void load(), COMMUNITY_REFRESH_MS);
    return () => { active = false; window.clearInterval(timer); };
  }, []);

  const initials = useMemo(
    () => ["Tümü", ...Array.from(new Set(communities.map((item) => initialOf(item.ad))))],
    [communities],
  );
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("tr-TR");
    return communities.filter(
      (item) =>
        (initial === "Tümü" || initialOf(item.ad) === initial) &&
        `${item.ad} ${item.email}`.toLocaleLowerCase("tr-TR").includes(normalizedQuery),
    );
  }, [communities, initial, query]);

  return (
    <section className="community-directory" aria-labelledby="community-directory-heading">
      <div className="community-directory-heading">
        <div>
          <p className="eyebrow">RTEÜ topluluk dizini</p>
          <h2 id="community-directory-heading">{loading ? "Topluluklar yükleniyor…" : error && communities.length === 0 ? "Topluluklar yüklenemedi." : `${communities.length} topluluk, tek yerde.`}</h2>
          <p>İlgi duyduğun topluluğu ara, resmi sayfasını aç ve kampüsteki yerini bul.</p>
          <p>SKS listesi saatlik kontrol edilir.{sourceUpdated ? ` Resmî liste güncellemesi: ${sourceUpdated}.` : ""}</p>
          {fetchedAt && <p role="status">Son alınan veri: {new Date(fetchedAt).toLocaleString("tr-TR")}</p>}
          {stale && <p role="alert">Güncel SKS listesi alınamadı; son başarılı kayıtlar gösteriliyor. <a href={rteuCommunitySource} target="_blank" rel="noreferrer">Resmî listeyi aç</a></p>}
          {error && <p role="alert">{error} <a href={rteuCommunitySource} target="_blank" rel="noreferrer">Resmî listeyi aç</a></p>}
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
          <article className="community-directory-card paper-card" key={`${community.sira}-${community.ad}`}>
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
          {community.email && <a className="community-email-link" href={`mailto:${community.email}`} aria-label={`${community.ad} topluluğuna e-posta gönder`}>{community.email}</a>}
          </article>
        ))}
      </div>

      {!loading && !error && filtered.length === 0 && (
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
