import type { Metadata } from "next";
import { RewardsMarket } from "@/components/rewards-market";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "İyilik Puanı Marketi" };
export default function RewardsPage() { return <main><SiteHeader /><div className="feature-page-shell"><RewardsMarket /></div></main>; }
