"use client";

import { Menu, Plus, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { NotificationDropdown } from "@/components/notification-dropdown";
import {
  PreferenceControls,
  usePreferences,
} from "@/components/ui-preferences";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { locale } = usePreferences();
  const copy = locale === "tr"
    ? {
        home: "Kampüs Gönüllülük ana sayfa",
        menu: "Ana menü",
        events: "Etkinlikler",
        campus: "Kampüs+",
        leaderboard: "Liderlik",
        applications: "Başvurularım",
        create: "Etkinlik oluştur",
      }
    : {
        home: "Campus Volunteering home",
        menu: "Main menu",
        events: "Events",
        campus: "Campus+",
        leaderboard: "Leaderboard",
        applications: "My applications",
        create: "Create event",
      };

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand brand-lockup" href="/" aria-label={copy.home}>
          <span>Kampüs Gönüllülük</span>
          <Image
            className="rteu-brand-logo"
            src="/rteu-logo-official-horizontal.png"
            alt=""
            width={1632}
            height={593}
            priority
          />
        </Link>
        <nav
          aria-label={copy.menu}
          className={menuOpen ? "main-nav is-open" : "main-nav"}
        >
          <Link href="/etkinlikler" onClick={() => setMenuOpen(false)}>
            {copy.events}
          </Link>
          <Link href="/kampus-plus" onClick={() => setMenuOpen(false)}>
            {copy.campus}
          </Link>
          <Link href="/liderlik" onClick={() => setMenuOpen(false)}>
            {copy.leaderboard}
          </Link>
          <Link className="nav-applications" href="/profil#basvurular" onClick={() => setMenuOpen(false)}>
            {copy.applications}
          </Link>
          <Link
            className="mobile-create"
            href="/etkinlikler/yeni"
            onClick={() => setMenuOpen(false)}
          >
            <Plus aria-hidden="true" size={17} />
            {copy.create}
          </Link>
        </nav>
        <div className="header-actions">
          <PreferenceControls />
          <Link className="create-link" href="/etkinlikler/yeni">
            <Plus aria-hidden="true" size={17} />
            {copy.create}
          </Link>
          <NotificationDropdown />
          <Link className="profile-avatar" href="/profil" aria-label="Profilim">
            ÖG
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
