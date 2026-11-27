import type { Metadata } from "next";
import { Award, Building2, Crown, Star, TrendingUp, Trophy } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { clubs, facultyImpact, leaderboard } from "@/lib/platform-data";

export const metadata: Metadata = { title: "Kampüs Liderlik Tablosu" };

export default function LeaderboardPage() {
  return <main><SiteHeader /><div className="feature-page-shell">
    <section className="leader-hero"><div><p className="eyebrow"><Trophy aria-hidden="true" size={16} /> Liderlik tablosu örneği</p><h1>İyilik çoğaldıkça, kampüs kazanır.</h1><p>Bu sıralama tanıtım verileriyle hazırlanmış bir tasarım örneğidir; gerçek kampüs sıralaması olarak değerlendirilmemelidir.</p></div><div className="leader-season paper-card"><Crown aria-hidden="true" /><span>Örnek dönem</span><strong>Tanıtım</strong><small>Gerçek kampüs toplamı değildir.</small></div></section>
    <section className="leader-grid"><div className="leaderboard-panel paper-card"><div className="panel-title"><span className="panel-icon"><Award aria-hidden="true" /></span><div><p className="eyebrow">Örnek sıralama</p><h2>Gönüllü liderleri</h2></div></div><ol className="leader-list">{leaderboard.map((person) => <li key={person.ad}><span className={`rank rank-${person.sira}`}>{person.sira}</span><div><strong>{person.ad}</strong><small>{person.bolum} · {person.rozet}</small></div><div><strong>{person.saat} saat</strong><span>{person.puan.toLocaleString("tr-TR")} puan</span></div></li>)}</ol></div><div className="faculty-panel paper-card"><div className="panel-title"><span className="panel-icon sage"><Building2 aria-hidden="true" /></span><div><p className="eyebrow">Örnek karşılaştırma</p><h2>Fakülte etkisi</h2></div></div><div className="faculty-list">{facultyImpact.map((faculty) => <div key={faculty.ad}><span><strong>{faculty.ad}</strong><small>{faculty.saat.toLocaleString("tr-TR")} saat</small></span><div className="progress-track"><i style={{ width: `${faculty.oran}%` }} /></div></div>)}</div></div></section>
    <section className="club-rank-section"><div className="section-heading"><div><p className="eyebrow">Kulüp etki sıralaması</p><h2>Topluluğunu büyütenler</h2></div><span className="metric-trend"><TrendingUp aria-hidden="true" size={14} /> Memnuniyet + erişim puanı</span></div><div className="club-rank-grid">{clubs.slice(0, 3).map((club, index) => <article className="club-rank-card paper-card" key={club.ad}><span>{index + 1}</span><div><h3>{club.ad}</h3><p>{club.alan}</p></div><strong><Star aria-hidden="true" size={15} /> {club.puan}</strong><small>{club.gonullu} gönüllü</small></article>)}</div></section>
  </div></main>;
}
