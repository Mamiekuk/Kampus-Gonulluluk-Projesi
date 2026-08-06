import type { Metadata } from "next";
import { ArrowRight, BadgeCheck, CalendarDays, Star, UsersRound } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { clubs } from "@/lib/platform-data";

export const metadata: Metadata = { title: "Onaylı Kulüp & Topluluklar" };
export default function ClubsPage() { return <main><SiteHeader /><div className="feature-page-shell"><section className="clubs-hero"><p className="eyebrow"><BadgeCheck aria-hidden="true" size={16} /> Onaylı kulüp & topluluklar</p><h1>Güvendiğin toplulukla, gerçek etki yarat.</h1><p>Kurumsal rozet; kulübün üniversite tarafından doğrulandığını ve faaliyetlerinin izlenebilir olduğunu gösterir.</p></section><section className="verified-club-grid">{clubs.map((club) => <article className="verified-club-card paper-card" key={club.ad}><div className={`club-cover ${club.renk}`}><span>{club.ad.split(" ").map((word) => word[0]).slice(0, 2).join("")}</span><BadgeCheck aria-label="Doğrulanmış topluluk" /></div><div><p>{club.alan}</p><h2>{club.ad}</h2><div className="club-metrics"><span><UsersRound aria-hidden="true" /> {club.gonullu} gönüllü</span><span><CalendarDays aria-hidden="true" /> {club.etkinlik} etkinlik</span><span><Star aria-hidden="true" /> {club.puan}</span></div><Link className="text-link" href="/etkinlikler">Etkinliklerini gör <ArrowRight aria-hidden="true" size={17} /></Link></div></article>)}</section></div></main>; }
