import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { CampusFeed } from "@/components/campus-feed";
import { CampusStories } from "@/components/campus-stories";
import { EventAlbums } from "@/components/event-albums";

export const metadata: Metadata = { title: "Kampüs Hikâyeleri & Albüm" };

export default function StoriesPage() {
  return (
    <main>
      <SiteHeader />
      <div className="feature-page-shell">
        <CampusStories />
        <CampusFeed />
        <EventAlbums />
      </div>
    </main>
  );
}
