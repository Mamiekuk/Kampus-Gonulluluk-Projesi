import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { EventForm } from "@/components/event/event-form";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = {
  title: "Etkinlik Oluştur",
};

export default function NewEventPage() {
  return (
    <main>
      <SiteHeader />
      <div className="create-event-shell">
        <section className="create-event-intro">
          <div>
            <p className="eyebrow">Resmî etkinlik kaydı</p>
            <h1>Etkinlik oluştur</h1>
            <p>
              Üniversitenin bilimsel toplantı ve faaliyet şablonuyla uyumlu,
              eksiksiz bir kayıt oluştur.
            </p>
          </div>
          <div className="official-template-note">
            <ShieldCheck aria-hidden="true" />
            <p>
              <strong>Excel şablonuyla uyumlu</strong>
              Alan adları ve seçenekler resmî veri yapısını izler.
            </p>
          </div>
        </section>
        <EventForm />
      </div>
    </main>
  );
}
