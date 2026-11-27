"use client";

import { Bell, Inbox, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type Notification = {
  id: string; title: string; description: string; href: string;
  read: boolean; createdAt: string;
};

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/bildirimler", { cache: "no-store" });
      const result = await response.json() as { success: boolean; data?: Notification[]; message?: string };
      if (!response.ok || !result.success) throw new Error(result.message || "Bildirimler alınamadı.");
      setItems(result.data ?? []);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Bildirimler alınamadı.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  async function markRead(item: Notification) {
    if (item.read) return;
    try {
      const response = await fetch("/api/bildirimler", {
        method: "PATCH", headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: item.id }),
      });
      if (response.ok) setItems((current) => current.map((entry) => entry.id === item.id ? { ...entry, read: true } : entry));
    } catch { /* Bağlantı açılmaya devam eder; sonraki açılışta tekrar denenebilir. */ }
  }

  const unread = items.filter((item) => !item.read).length;
  return <div className="notification-root" ref={rootRef}>
    <button className="icon-button notification-button" type="button" aria-label="Bildirimler"
      aria-expanded={open} onClick={() => { setOpen((current) => !current); if (!open) void load(); }}>
      <Bell aria-hidden="true" size={22} />
      {unread > 0 && <span className="notification-badge">{unread > 9 ? "9+" : unread}</span>}
    </button>
    {open && <div className="notification-panel" role="dialog" aria-label="Bildirimler">
      <div className="notification-heading"><div><p>Bildirimler</p><span>{unread ? `${unread} okunmamış bildirim` : "Yeni bildirim yok"}</span></div>
        <button className="panel-close" type="button" aria-label="Bildirimleri kapat" onClick={() => setOpen(false)}><X aria-hidden="true" size={18} /></button>
      </div>
      {loading && <p className="notification-message" role="status">Bildirimler yükleniyor…</p>}
      {error && <p className="notification-message" role="alert">{error} <button type="button" onClick={() => void load()}>Tekrar dene</button></p>}
      {!loading && !error && (items.length
        ? <div className="notification-list">{items.map((item) => <div className={`notification-item${item.read ? " is-read" : ""}`} key={item.id}>
            <span className="notification-status info"><Bell aria-hidden="true" size={16} /></span>
            <Link href={item.href} onClick={() => { void markRead(item); setOpen(false); }}>
              <strong>{item.title}</strong><span>{item.description}</span>
              <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleDateString("tr-TR")}</time>
            </Link>
          </div>)}</div>
        : <div className="notification-empty"><span><Inbox aria-hidden="true" size={24} /></span><strong>Şimdilik her şey sakin</strong><p>Etkinlik güncellemelerin olduğunda burada görünecek.</p></div>)}
    </div>}
  </div>;
}
