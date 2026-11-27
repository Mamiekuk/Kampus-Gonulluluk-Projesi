import type { Metadata } from "next";
import { PlatformHub } from "@/components/platform-hub";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Kampüs+ Olanakları",
  description: "SKS etkinliklerini, öğrenci topluluklarını, kampüs haritasını ve fotoğraf albümlerini Kampüs+ içinde keşfet.",
};

export default function CampusPlusPage() {
  return <main><SiteHeader /><div className="product-shell"><PlatformHub /></div></main>;
}
