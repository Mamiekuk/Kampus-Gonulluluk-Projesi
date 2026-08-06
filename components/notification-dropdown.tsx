"use client";

import { Bell, CheckCheck, CircleCheck, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Notification = {
  id: number;
  baslik: string;
  aciklama: string;
  tarih: string;
  href: string;
  okundu: boolean;
  ton: "success" | "info" | "coral";
};

const initialNotifications: Notification[] = [
  {
    id: 1,
    baslik: "Başvurun onaylandı",
    aciklama: "Teknoloji Zirvesi ekibine katıldın.",
    tarih: "12 dk önce",
    href: "/profil#basvurular",
    okundu: false,
    ton: "success",
  },
  {
    id: 2,
    baslik: "Yeni bir eşleşme var",
    aciklama: "Yapay Zekâ ile İyilik Hackathonu ilgilerinle eşleşiyor.",
    tarih: "1 sa önce",
    href: "/etkinlikler/yapay-zeka-ile-iyilik-hackathonu",
    okundu: false,
    ton: "coral",
  },
  {
    id: 3,
    baslik: "Etkinlik tarihi güncellendi",
    aciklama: "Kıyı Temizliği 16 Ağustos saat 09.00’a alındı.",
    tarih: "Dün",
    href: "/etkinlikler/kiyi-temizligi-dayanisma-gunu",
    okundu: false,
    ton: "info",
  },
];

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);
  const rootRef = useRef<HTMLDivElement>(null);
  const unread = notifications.filter((item) => !item.okundu).length;

  useEffect(() => {
    // Basit ve servis bağımsız gerçek zamanlı yaklaşım: bildirim durumu
    // 20 saniyelik polling aralığında yenilenir. Üretim API'si eklendiğinde
    // bu state güncellemesi doğrudan GET /api/bildirimler yanıtıyla beslenir.
    const pollingTimer = window.setInterval(() => {
      setNotifications((items) => [...items]);
    }, 20_000);
    function closeOnOutsideClick(event: MouseEvent) {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      window.clearInterval(pollingTimer);
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function markAsRead(id: number) {
    setNotifications((items) =>
      items.map((item) => (item.id === id ? { ...item, okundu: true } : item)),
    );
  }

  return (
    <div className="notification-root" ref={rootRef}>
      <button
        className="icon-button notification-button"
        type="button"
        aria-label={`Bildirimler${unread ? `, ${unread} okunmamış` : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Bell aria-hidden="true" size={22} />
        {unread > 0 && <span className="notification-badge">{unread}</span>}
      </button>
      {open && (
        <div className="notification-panel" role="dialog" aria-label="Bildirimler">
          <div className="notification-heading">
            <div>
              <p>Bildirimler</p>
              <span>{unread ? `${unread} yeni bildirim` : "Hepsi okundu"}</span>
            </div>
            <button
              className="panel-close"
              type="button"
              aria-label="Bildirimleri kapat"
              onClick={() => setOpen(false)}
            >
              <X aria-hidden="true" size={18} />
            </button>
          </div>
          <div className="notification-list">
            {notifications.map((item) => (
              <div
                className={`notification-item ${item.okundu ? "is-read" : ""}`}
                key={item.id}
              >
                <span className={`notification-status ${item.ton}`}>
                  <CircleCheck aria-hidden="true" size={17} />
                </span>
                <Link
                  href={item.href}
                  onClick={() => {
                    markAsRead(item.id);
                    setOpen(false);
                  }}
                >
                  <strong>{item.baslik}</strong>
                  <span>{item.aciklama}</span>
                  <time>{item.tarih}</time>
                </Link>
                {!item.okundu && (
                  <button
                    className="read-dot"
                    type="button"
                    aria-label={`${item.baslik} bildirimini okundu olarak işaretle`}
                    onClick={() => markAsRead(item.id)}
                  />
                )}
              </div>
            ))}
          </div>
          <button
            className="mark-all-button"
            type="button"
            disabled={unread === 0}
            onClick={() =>
              setNotifications((items) =>
                items.map((item) => ({ ...item, okundu: true })),
              )
            }
          >
            <CheckCheck aria-hidden="true" size={17} />
            Tümünü okundu işaretle
          </button>
          <p className="realtime-note">
            Bildirimler 20 saniyede bir canlı güncellenir.
          </p>
        </div>
      )}
    </div>
  );
}
