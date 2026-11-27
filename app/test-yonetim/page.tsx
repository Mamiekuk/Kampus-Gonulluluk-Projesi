import { notFound, redirect } from "next/navigation";
import { getChatGPTUser } from "@/app/chatgpt-auth";
import { SiteHeader } from "@/components/site-header";
import { TestOverview } from "@/components/test-overview";
import { SuperAdminControls } from "@/components/super-admin-controls";
import { SignOutButton } from "@/components/sign-out-button";
import Link from "next/link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Süper Admin Paneli" };

export default async function TestManagementPage() {
  const user = await getChatGPTUser();
  if (!user) redirect("/giris");
  if (!user.isTest || user.testRole !== "SUPER_ADMIN") notFound();
  return <main>
    <SiteHeader />
    <div className="feature-page-shell">
      <section className="product-section">
        <p className="eyebrow">Süper admin test alanı</p>
        <h1>Süper admin paneli</h1>
        <p>Site yönetimi için test alanı. Bu panel yalnızca işaretli test kayıtlarını gösterir ve düzenler.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 20 }}><Link className="secondary-button" href="/dashboard">Etkinlik kayıtlarını yönet</Link><SignOutButton /></div>
        <TestOverview />
        <SuperAdminControls />
      </section>
    </div>
  </main>;
}
