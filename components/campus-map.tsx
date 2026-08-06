"use client";

import { ArrowRight, BellRing, Crosshair, MapPin, Navigation, Plus, Radar, UsersRound } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { campusLocations, rideGroups } from "@/lib/platform-data";

type Point = { lat: number; lng: number; label: string };

function distanceMeters(first: Point, second: { lat: number; lng: number }) {
  const radius = 6_371_000;
  const toRadians = (value: number) => value * Math.PI / 180;
  const deltaLat = toRadians(second.lat - first.lat);
  const deltaLng = toRadians(second.lng - first.lng);
  const a = Math.sin(deltaLat / 2) ** 2
    + Math.cos(toRadians(first.lat)) * Math.cos(toRadians(second.lat))
    * Math.sin(deltaLng / 2) ** 2;
  return Math.round(radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function CampusMap() {
  const [selected, setSelected] = useState(campusLocations[0]);
  const [joined, setJoined] = useState<string[]>([]);
  const [userPoint, setUserPoint] = useState<Point | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [alertsEnabled, setAlertsEnabled] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAlertsEnabled(window.localStorage.getItem("kampus-proximity-alerts") === "on");
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const nearby = useMemo(() => {
    if (!userPoint) return [];
    return campusLocations
      .map((location) => ({ ...location, distance: distanceMeters(userPoint, location) }))
      .sort((first, second) => first.distance - second.distance);
  }, [userPoint]);

  function choosePoint(point: Point) {
    setUserPoint(point);
    const closest = campusLocations
      .map((location) => ({ location, distance: distanceMeters(point, location) }))
      .sort((first, second) => first.distance - second.distance)[0];
    if (closest) {
      setSelected(closest.location);
      setLocationMessage(`${point.label} konumuna en yakın fırsat ${closest.distance} metre uzakta.`);
      if (alertsEnabled && closest.distance <= 1000 && "Notification" in window && Notification.permission === "granted") {
        new Notification("Yakınında gönüllülük fırsatı var", {
          body: `${closest.location.etkinlik} · ${closest.location.ad}`,
        });
      }
    }
  }

  function locateUser() {
    if (!navigator.geolocation) {
      setLocationMessage("Tarayıcınız konum özelliğini desteklemiyor; aşağıdan fakültenizi seçin.");
      return;
    }
    setLocationMessage("Konumunuz belirleniyor…");
    navigator.geolocation.getCurrentPosition(
      (position) => choosePoint({ lat: position.coords.latitude, lng: position.coords.longitude, label: "Mevcut konumunuz" }),
      () => setLocationMessage("Konum izni alınamadı; aşağıdan fakültenizi seçebilirsiniz."),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }

  async function toggleAlerts() {
    if (alertsEnabled) {
      setAlertsEnabled(false);
      window.localStorage.setItem("kampus-proximity-alerts", "off");
      setLocationMessage("Yakın fırsat bildirimleri kapatıldı.");
      return;
    }
    if (!("Notification" in window)) {
      setLocationMessage("Bu tarayıcı anlık bildirimleri desteklemiyor.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setLocationMessage("Bildirim izni verilmedi. İstediğiniz zaman tarayıcı ayarlarından açabilirsiniz.");
      return;
    }
    setAlertsEnabled(true);
    window.localStorage.setItem("kampus-proximity-alerts", "on");
    setLocationMessage("Yakın fırsat bildirimleri açıldı.");
  }

  return (
    <>
      <section className="map-intro">
        <div><p className="eyebrow"><Navigation aria-hidden="true" size={16} /> İnteraktif gönüllülük haritası</p><h1>İyilik sana ne kadar yakın?</h1><p>Kampüs ve şehirdeki etkinlikleri pinlerle keşfet; bulunduğun fakülteye yakın fırsatlar için bildirim al.</p></div>
        <div className="map-intro-actions"><button className="primary-button" type="button" onClick={locateUser}><Crosshair aria-hidden="true" size={18} /> Konumumu göster</button><button className={alertsEnabled ? "secondary-button is-enabled" : "secondary-button"} type="button" onClick={() => void toggleAlerts()}><BellRing aria-hidden="true" size={18} /> {alertsEnabled ? "Bildirimler açık" : "Yakın fırsat bildirimi"}</button></div>
      </section>

      <section className="proximity-panel paper-card" aria-labelledby="proximity-title">
        <div><span><Radar aria-hidden="true" /></span><div><p className="eyebrow">Yakınımdaki fırsatlar</p><h2 id="proximity-title">Fakülteni seç veya konumunu kullan</h2></div></div>
        <div className="faculty-quick-picks">
          <button type="button" onClick={() => choosePoint({ lat: 41.0478, lng: 40.4934, label: "Mühendislik Fakültesi" })}>Mühendislik</button>
          <button type="button" onClick={() => choosePoint({ lat: 41.0471, lng: 40.4922, label: "Merkez Kütüphane" })}>Merkez Kampüs</button>
          <button type="button" onClick={() => choosePoint({ lat: 41.0486, lng: 40.4918, label: "Konferans Salonu" })}>Sosyal Alanlar</button>
        </div>
        {locationMessage && <p className="location-message" role="status">{locationMessage}</p>}
        {nearby.length > 0 && <div className="nearby-list">{nearby.slice(0, 3).map((item) => <button type="button" key={item.id} onClick={() => setSelected(item)}><MapPin aria-hidden="true" size={17} /><span><strong>{item.etkinlik}</strong><small>{item.ad}</small></span><em>{item.distance < 1000 ? `${item.distance} m` : `${(item.distance / 1000).toFixed(1)} km`}</em></button>)}</div>}
      </section>

      <section className="map-layout">
        <div className="campus-map paper-card" aria-label="Etkinlik konumları">
          <span className="map-road road-a" /><span className="map-road road-b" /><span className="map-green green-a" /><span className="map-green green-b" />
          <div className="map-building building-a">Kütüphane</div><div className="map-building building-b">Mühendislik</div><div className="map-building building-c">Konferans</div>
          {userPoint && <span className="user-map-position" style={{ left: "58%", top: "48%" }} aria-label={userPoint.label}><Crosshair aria-hidden="true" /></span>}
          {campusLocations.map((location) => <button key={location.id} className={selected.id === location.id ? "map-pin is-active" : "map-pin"} type="button" style={{ left: `${location.x}%`, top: `${location.y}%` }} aria-label={`${location.ad}: ${location.etkinlik}`} onClick={() => setSelected(location)}><MapPin aria-hidden="true" /></button>)}
        </div>
        <aside className="map-detail paper-card"><p className="eyebrow">Seçili konum</p><h2>{selected.ad}</h2><strong>{selected.etkinlik}</strong><span>{selected.zaman}</span><p>Ana girişten erişilebilir rota. Asansör ve engelsiz giriş bilgisi etkinlik ekibi tarafından doğrulandı.</p><Link className="secondary-button" href={`/etkinlikler/${selected.slug}`}>Etkinliği incele <ArrowRight aria-hidden="true" size={17} /></Link></aside>
      </section>

      <section className="ride-section"><div className="section-heading"><div><p className="eyebrow">Yol arkadaşı / birlikte git</p><h2>Yolda da topluluk var</h2></div><button className="secondary-button" type="button"><Plus aria-hidden="true" size={17} /> Grup oluştur</button></div><div className="ride-grid">{rideGroups.map((group) => { const isJoined = joined.includes(group.ad); return <article className="ride-card paper-card" key={group.ad}><span><UsersRound aria-hidden="true" /></span><div><h3>{group.ad}</h3><p>{group.saat} · {group.kisi} kişi katılıyor · {group.yer} yer açık</p></div><button type="button" onClick={() => setJoined((current) => isJoined ? current.filter((item) => item !== group.ad) : [...current, group.ad])}>{isJoined ? "Katıldın" : "Katıl"}</button></article>; })}</div></section>
    </>
  );
}
