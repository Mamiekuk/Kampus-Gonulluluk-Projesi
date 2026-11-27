import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { CampusStories } from "@/components/campus-stories";

export const metadata: Metadata = { title: "Kampüs Fotoğraf Albümleri" };

export default function StoriesPage() {
  return (
    <main>
      <SiteHeader />
      <div className="feature-page-shell">
        <CampusStories />
      </div>
    </main>
  );
}
