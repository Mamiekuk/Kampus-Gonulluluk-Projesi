"use client";

import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Crosshair,
  MapPin,
  Navigation,
  Plus,
  Radar,
  Route,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import { campusLocations, rideGroups } from "@/lib/platform-data";

type Point = { lat: number; lng: number; label: string };
type RideGroup = { ad: string; saat: string; kisi: number; yer: number };

const CAMPUS_BOUNDS = {
  north: 41.0391,
  east: 40.49555,
  south: 41.03585,
  west: 40.49065,
};

const campusMapUrl = "https://www.openstreetmap.org/export/embed.html?bbox=40.49065%2C41.03585%2C40.49555%2C41.03910&layer=mapnik&marker=41.03750%2C40.49311";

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

function mapPosition(point: Point) {
  const isOnCampus = point.lat <= CAMPUS_BOUNDS.north
    && point.lat >= CAMPUS_BOUNDS.south
    && point.lng <= CAMPUS_BOUNDS.east
    && point.lng >= CAMPUS_BOUNDS.west;
  if (!isOnCampus) return null;
  return {
    left: `${((point.lng - CAMPUS_BOUNDS.west) / (CAMPUS_BOUNDS.east - CAMPUS_BOUNDS.west)) * 100}%`,
    top: `${((CAMPUS_BOUNDS.north - point.lat) / (CAMPUS_BOUNDS.north - CAMPUS_BOUNDS.south)) * 100}%`,
  };
}

function isRideGroup(value: unknown): value is RideGroup {
  if (!value || typeof value !== "object") return false;
  const group = value as Record<string, unknown>;
  return typeof group.ad === "string"
    && typeof group.saat === "string"
    && typeof group.kisi === "number"
    && typeof group.yer === "number";
}

export function CampusMap() {
  const [selected, setSelected] = useState<(typeof campusLocations)[number]>(campusLocations[0]);
  const [joined, setJoined] = useState<string[]>([]);
  const [createdGroups, setCreatedGroups] = useState<RideGroup[]>([]);
  const [rideModalOpen, setRideModalOpen] = useState(false);
  const [rideStatus, setRideStatus] = useState("");
  const [userPoint, setUserPoint] = useState<Point | null>(null);
  const [locationMessage, setLocationMessage] = useState("");
  const [alertsEnabled, setAlertsEnabled] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAlertsEnabled(window.localStorage.getItem("kampus-proximity-alerts") === "on");
      try {
        const saved = JSON.parse(window.localStorage.getItem("kampus-ride-groups") ?? "[]") as unknown;
        if (Array.isArray(saved)) setCreatedGroups(saved.filter(isRideGroup));
      } catch {
        window.localStorage.removeItem("kampus-ride-groups");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!rideModalOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setRideModalOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [rideModalOpen]);

  const nearby = useMemo(() => {
    if (!userPoint) return [];
    return campusLocations
      .map((location) => ({ ...location, distance: distanceMeters(userPoint, location) }))
      .sort((first, second) => first.distance - second.distance);
  }, [userPoint]);

  const userMapPosition = useMemo(() => userPoint ? mapPosition(userPoint) : null, [userPoint]);
  const allRideGroups = useMemo(() => [...createdGroups, ...rideGroups], [createdGroups]);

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

  function createRideGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const start = String(form.get("start") ?? "").trim();
    const destination = String(form.get("destination") ?? "").trim();
    const time = String(form.get("time") ?? "").trim();
    const capacity = Math.min(8, Math.max(2, Number(form.get("capacity")) || 4));
    if (!start || !destination || !time) return;

    const group: RideGroup = {
      ad: `${start} → ${destination}`,
      saat: time,
      kisi: 1,
      yer: capacity - 1,
    };
    const next = [group, ...createdGroups];
    setCreatedGroups(next);
    window.localStorage.setItem("kampus-ride-groups", JSON.stringify(next));
    setRideStatus(`${group.ad} grubu bu cihazda kaydedildi ve listeye eklendi.`);
    setRideModalOpen(false);
  }

  return (
    <>
      <section className="map-intro">
        <div><p className="eyebrow"><Navigation aria-hidden="true" size={16} /> İnteraktif gönüllülük haritası</p><h1>İyilik sana ne kadar yakın?</h1><p>Zihni Derin Yerleşkesi’ndeki etkinlikleri gerçek kampüs görünümü üzerinde keşfet; bulunduğun noktaya yakın fırsatlar için bildirim al.</p></div>
        <div className="map-intro-actions"><button className="primary-button" type="button" onClick={locateUser}><Crosshair aria-hidden="true" size={18} /> Konumumu göster</button><button className={alertsEnabled ? "secondary-button is-enabled" : "secondary-button"} type="button" onClick={() => void toggleAlerts()}><BellRing aria-hidden="true" size={18} /> {alertsEnabled ? "Bildirimler açık" : "Yakın fırsat bildirimi"}</button></div>
      </section>

      <section className="proximity-panel paper-card" aria-labelledby="proximity-title">
        <div><span><Radar aria-hidden="true" /></span><div><p className="eyebrow">Yakınımdaki fırsatlar</p><h2 id="proximity-title">Fakülteni seç veya konumunu kullan</h2></div></div>
        <div className="faculty-quick-picks">
          <button type="button" onClick={() => choosePoint({ lat: 41.03806, lng: 40.49365, label: "Mühendislik ve Mimarlık Fakültesi" })}>Mühendislik</button>
          <button type="button" onClick={() => choosePoint({ lat: 41.03763, lng: 40.49201, label: "Merkez Kütüphane" })}>Merkez Kampüs</button>
          <button type="button" onClick={() => choosePoint({ lat: 41.0374, lng: 40.49388, label: "Kongre ve Kültür Merkezi" })}>Sosyal Alanlar</button>
        </div>
        {locationMessage && <p className="location-message" role="status">{locationMessage}</p>}
        {nearby.length > 0 && <div className="nearby-list">{nearby.slice(0, 3).map((item) => <button type="button" key={item.id} onClick={() => setSelected(item)}><MapPin aria-hidden="true" size={17} /><span><strong>{item.etkinlik}</strong><small>{item.ad}</small></span><em>{item.distance < 1000 ? `${item.distance} m` : `${(item.distance / 1000).toFixed(1)} km`}</em></button>)}</div>}
      </section>

      <section className="map-layout">
        <div className="campus-map paper-card" aria-label="RTEÜ Zihni Derin Yerleşkesi etkinlik haritası">
          <iframe title="Recep Tayyip Erdoğan Üniversitesi Zihni Derin Yerleşkesi haritası" src={campusMapUrl} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
          <div className="campus-map-heading"><span><strong>RTEÜ</strong> Zihni Derin Yerleşkesi</span><small>Merkez / Rize</small></div>
          {userMapPosition && <span className="user-map-position" style={userMapPosition} aria-label={userPoint?.label}><Crosshair aria-hidden="true" /></span>}
          {campusLocations.map((location) => <button key={location.id} className={selected.id === location.id ? "map-pin is-active" : "map-pin"} type="button" style={{ left: `${location.x}%`, top: `${location.y}%` }} aria-label={`${location.ad}: ${location.etkinlik}`} onClick={() => setSelected(location)}><MapPin aria-hidden="true" /></button>)}
          <div className="campus-map-source"><span>Şematik etkinlik katmanı</span><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap katkıcıları</a></div>
        </div>
        <aside className="map-detail paper-card"><p className="eyebrow">Seçili konum</p><h2>{selected.ad}</h2><strong>{selected.etkinlik}</strong><span>{selected.zaman}</span><p>Yerleşke içi erişilebilir rota. Asansör ve engelsiz giriş bilgisi etkinlik ekibi tarafından doğrulandı.</p><Link className="secondary-button" href={`/etkinlikler/${selected.slug}`}>Etkinliği incele <ArrowRight aria-hidden="true" size={17} /></Link></aside>
      </section>

      <section className="ride-section">
        <div className="section-heading"><div><p className="eyebrow">Yol arkadaşı / birlikte git</p><h2>Yolda da topluluk var</h2></div><button className="secondary-button" type="button" aria-haspopup="dialog" onClick={() => setRideModalOpen(true)}><Plus aria-hidden="true" size={17} /> Grup oluştur</button></div>
        {rideStatus && <p className="ride-status" role="status"><CheckCircle2 aria-hidden="true" size={17} /> {rideStatus}</p>}
        <div className="ride-grid">{allRideGroups.map((group, index) => { const groupKey = `${group.ad}-${group.saat}-${index}`; const isJoined = joined.includes(groupKey); return <article className="ride-card paper-card" key={groupKey}><span><UsersRound aria-hidden="true" /></span><div><h3>{group.ad}</h3><p>{group.saat} · {group.kisi + (isJoined ? 1 : 0)} kişi katılıyor · {Math.max(0, group.yer - (isJoined ? 1 : 0))} yer açık</p></div><button type="button" onClick={() => setJoined((current) => isJoined ? current.filter((item) => item !== groupKey) : [...current, groupKey])}>{isJoined ? "Katıldın" : "Katıl"}</button></article>; })}</div>
      </section>

      {rideModalOpen && (
        <div className="modal-backdrop ride-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setRideModalOpen(false); }}>
          <section className="ride-modal" role="dialog" aria-modal="true" aria-labelledby="ride-modal-title">
            <button className="modal-close" type="button" aria-label="Pencereyi kapat" onClick={() => setRideModalOpen(false)}><X aria-hidden="true" size={19} /></button>
            <span className="ride-modal-icon"><Route aria-hidden="true" /></span>
            <p className="eyebrow">Birlikte git</p>
            <h2 id="ride-modal-title">Yeni yol arkadaşı grubu</h2>
            <p className="ride-modal-copy">Buluşma noktasını ve hedefi paylaş; aynı etkinliğe giden gönüllüler sana katılsın.</p>
            <form onSubmit={createRideGroup}>
              <label>Başlangıç noktası<input name="start" required maxLength={60} placeholder="Örn. Merkez Yurt" autoFocus /></label>
              <label>Hedef<input name="destination" required maxLength={60} placeholder="Örn. Merkez Kütüphane" /></label>
              <div>
                <label>Buluşma saati<input name="time" type="time" required /></label>
                <label>Toplam kapasite<select name="capacity" defaultValue="4"><option value="2">2 kişi</option><option value="3">3 kişi</option><option value="4">4 kişi</option><option value="5">5 kişi</option><option value="6">6 kişi</option><option value="8">8 kişi</option></select></label>
              </div>
              <button className="primary-button" type="submit"><Plus aria-hidden="true" size={17} /> Grubu yayınla</button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}
