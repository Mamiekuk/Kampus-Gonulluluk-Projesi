import type { Metadata } from "next";
import { CampusMap } from "@/components/campus-map";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Kampüs Haritası & Birlikte Git" };
export default function MapPage() { return <main><SiteHeader /><div className="feature-page-shell"><CampusMap /></div></main>; }
