"use client";

import { Menu, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { NotificationDropdown } from "@/components/notification-dropdown";
import { SiteLoginModal } from "@/components/site-login-modal";
import {
  PreferenceControls,
  usePreferences,
} from "@/components/ui-preferences";

type SiteRole = "GUEST" | "STUDENT" | "ORGANIZER" | "SUPER_ADMIN";
type Session = { authenticated: boolean; role: SiteRole; name: string; isTest?: boolean };

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]).join("").toLocaleUpperCase("tr-TR") || "H";
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const { locale } = usePreferences();

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/oturum", { cache: "no-store", signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<Session> : Promise.reject())
      .then((account) => setSession(account))
      .catch(() => {
        if (!controller.signal.aborted) setSession({ authenticated: false, role: "GUEST", name: "" });
      });
    return () => controller.abort();
  }, []);

  const copy = locale === "tr"
    ? {
        home: "Kampüs Gönüllülük ana sayfa", menu: "Ana menü", events: "Etkinlikler",
        how: "Nasıl çalışır?", campus: "Kampüs+",
        dashboard: "Yönetim paneli", allTests: "Süper admin",
        signIn: "Giriş yap", profile: "Profilim",
      }
    : {
        home: "Campus Volunteering home", menu: "Main menu", events: "Events",
        how: "How it works", campus: "Campus+",
        dashboard: "Management", allTests: "Super admin",
        signIn: "Sign in", profile: "My profile",
      };
  const role = session?.role;
  const isStudent = role === "STUDENT";
  const isOrganizer = role === "ORGANIZER";
  const isManager = isOrganizer || role === "SUPER_ADMIN";
  const isGuest = role === "GUEST";
  const accountHref = role === "SUPER_ADMIN" ? "/test-yonetim" : isManager ? "/dashboard" : "/profil";
  function openLogin() {
    setMenuOpen(false);
    setLoginOpen(true);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand brand-lockup" href="/" aria-label={copy.home}>
          <span>Kampüs Gönüllülük</span>
          <Image className="rteu-brand-logo" src="/rteu-logo-official-horizontal.png" alt="" width={1632} height={593} priority unoptimized />
        </Link>
        <nav aria-label={copy.menu} className={menuOpen ? "main-nav is-open" : "main-nav"}>
          <Link href="/etkinlikler" onClick={() => setMenuOpen(false)}>{copy.events}</Link>
          {(isGuest || isStudent) && <Link className="nav-secondary" href="/kampus-plus" onClick={() => setMenuOpen(false)}>{copy.campus}</Link>}
          {isManager && <Link href="/dashboard" onClick={() => setMenuOpen(false)}>{copy.dashboard}</Link>}
          {role === "SUPER_ADMIN" && <Link href="/test-yonetim" onClick={() => setMenuOpen(false)}>{copy.allTests}</Link>}
          {isGuest && <Link href="/#nasil-calisir" onClick={() => setMenuOpen(false)}>{copy.how}</Link>}
          {isStudent && <Link className="mobile-account" href={accountHref} onClick={() => setMenuOpen(false)}>{copy.profile}</Link>}
          {isGuest && <button className="mobile-sign-in" type="button" onClick={openLogin}>{copy.signIn}</button>}
        </nav>
        <div className="header-actions">
          <PreferenceControls />
          {isStudent && <NotificationDropdown />}
          {session?.authenticated && <Link className="profile-avatar" href={accountHref} aria-label={isManager ? copy.dashboard : copy.profile} title={session.name}><span aria-hidden="true">{initials(session.name)}</span></Link>}
          {isGuest && <button className="header-sign-in" type="button" onClick={openLogin}>{copy.signIn}</button>}
          <button className="menu-button" type="button" aria-label={menuOpen ? "Menüyü kapat" : "Menüyü aç"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      <SiteLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </header>
  );
}
