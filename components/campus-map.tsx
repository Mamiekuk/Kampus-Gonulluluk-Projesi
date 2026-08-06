"use client";

import { ArrowRight, MapPin, Navigation, Plus, UsersRound } from "lucide-react";
import { useState } from "react";
import { campusLocations, rideGroups } from "@/lib/platform-data";

export function CampusMap() {
  const [selected, setSelected] = useState(campusLocations[0]);
  const [joined, setJoined] = useState<string[]>([]);

  return (
    <>
      <section className="map-intro"><div><p className="eyebrow"><Navigation aria-hidden="true" size={16} /> Kampüs haritası</p><h1>Etkinliğe giden en sosyal yol.</h1><p>Mekânı bul, rotanı aç ve aynı yönden gelen öğrencilerle birlikte git.</p></div><button className="primary-button" type="button"><MapPin aria-hidden="true" size={18} /> Konumumu göster</button></section>
      <section className="map-layout">
        <div className="campus-map paper-card" aria-label="Etkinlik konumları">
          <span className="map-road road-a" /><span className="map-road road-b" /><span className="map-green green-a" /><span className="map-green green-b" />
          <div className="map-building building-a">Kütüphane</div><div className="map-building building-b">Mühendislik</div><div className="map-building building-c">Konferans</div>
          {campusLocations.map((location) => <button key={location.id} className={selected.id === location.id ? "map-pin is-active" : "map-pin"} type="button" style={{ left: `${location.x}%`, top: `${location.y}%` }} aria-label={`${location.ad}: ${location.etkinlik}`} onClick={() => setSelected(location)}><MapPin aria-hidden="true" /></button>)}
        </div>
        <aside className="map-detail paper-card"><p className="eyebrow">Seçili konum</p><h2>{selected.ad}</h2><strong>{selected.etkinlik}</strong><span>{selected.zaman}</span><p>Ana girişten erişilebilir rota ile 6 dakika. Asansör ve engelsiz giriş mevcut.</p><button className="secondary-button" type="button">Yol tarifini aç <ArrowRight aria-hidden="true" size={17} /></button></aside>
      </section>
      <section className="ride-section"><div className="section-heading"><div><p className="eyebrow">Yol arkadaşı / birlikte git</p><h2>Yolda da topluluk var</h2></div><button className="secondary-button" type="button"><Plus aria-hidden="true" size={17} /> Grup oluştur</button></div><div className="ride-grid">{rideGroups.map((group) => { const isJoined = joined.includes(group.ad); return <article className="ride-card paper-card" key={group.ad}><span><UsersRound aria-hidden="true" /></span><div><h3>{group.ad}</h3><p>{group.saat} · {group.kisi} kişi katılıyor · {group.yer} yer açık</p></div><button type="button" onClick={() => setJoined((current) => isJoined ? current.filter((item) => item !== group.ad) : [...current, group.ad])}>{isJoined ? "Katıldın" : "Katıl"}</button></article>; })}</div></section>
    </>
  );
}
