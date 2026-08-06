"use client";

import { Bell, Inbox, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeOnOutsideClick(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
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

  return (
    <div className="notification-root" ref={rootRef}>
      <button
        className="icon-button notification-button"
        type="button"
        aria-label="Bildirimler"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <Bell aria-hidden="true" size={22} />
      </button>

      {open && (
        <div className="notification-panel" role="dialog" aria-label="Bildirimler">
          <div className="notification-heading">
            <div>
              <p>Bildirimler</p>
              <span>Yeni bildirim yok</span>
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

          <div className="notification-empty">
            <span>
              <Inbox aria-hidden="true" size={24} />
            </span>
            <strong>Şimdilik her şey sakin</strong>
            <p>
              Başvuru ve etkinlik güncellemelerin olduğunda burada görünecek.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
