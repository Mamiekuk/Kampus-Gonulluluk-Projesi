import type { Metadata } from "next";
import { PlatformHub } from "@/components/platform-hub";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Kampüs+ Ürün Sistemi",
  description: "Kampüs Gönüllülük platformunun rollerini, akışlarını, veri modelini ve gelişim yol haritasını keşfedin.",
};

export default function CampusPlusPage() {
  return <main><SiteHeader /><div className="product-shell"><PlatformHub /></div></main>;
}
