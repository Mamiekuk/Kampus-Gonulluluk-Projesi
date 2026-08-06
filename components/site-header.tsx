"use client";

import { Menu, Plus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { NotificationDropdown } from "@/components/notification-dropdown";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href="/" aria-label="Kampüs Gönüllülük ana sayfa">
          Kampüs Gönüllülük
        </Link>
        <nav
          aria-label="Ana menü"
          className={menuOpen ? "main-nav is-open" : "main-nav"}
        >
          <Link href="/etkinlikler" onClick={() => setMenuOpen(false)}>
            Etkinlikler
          </Link>
          <Link href="/profil#basvurular" onClick={() => setMenuOpen(false)}>
            Başvurularım
          </Link>
          <Link href="/profil" onClick={() => setMenuOpen(false)}>
            Profilim
          </Link>
          <Link
            className="mobile-create"
            href="/etkinlikler/yeni"
            onClick={() => setMenuOpen(false)}
          >
            <Plus aria-hidden="true" size={17} />
            Etkinlik oluştur
          </Link>
        </nav>
        <div className="header-actions">
          <Link className="create-link" href="/etkinlikler/yeni">
            <Plus aria-hidden="true" size={17} />
            Etkinlik oluştur
          </Link>
          <NotificationDropdown />
          <Link className="profile-avatar" href="/profil" aria-label="Profilim">
            EY
          </Link>
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
