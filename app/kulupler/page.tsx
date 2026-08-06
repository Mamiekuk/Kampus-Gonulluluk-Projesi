import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";
import { CommunityDirectory } from "@/components/community-directory";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "RTEÜ Kulüp & Toplulukları" };

export default function ClubsPage() {
  return (
    <main>
      <SiteHeader />
      <div className="feature-page-shell clubs-page-shell">
        <section className="clubs-hero">
          <p className="eyebrow"><BadgeCheck aria-hidden="true" size={16} /> Onaylı kulüp & topluluklar</p>
          <h1>Topluluğunu bul, kampüse katıl.</h1>
          <p>Recep Tayyip Erdoğan Üniversitesi bünyesindeki tüm öğrenci topluluklarını resmi listeyle birlikte keşfet.</p>
        </section>
        <CommunityDirectory />
      </div>
    </main>
  );
}
