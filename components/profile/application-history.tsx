import { ArrowRight, ClipboardList } from "lucide-react";
import Link from "next/link";

export function ApplicationHistory() {
  return (
    <article className="application-empty paper-card">
      <span className="application-empty-icon">
        <ClipboardList aria-hidden="true" size={28} />
      </span>
      <div>
        <p className="eyebrow">Temiz bir başlangıç</p>
        <h3>Henüz bir başvurun yok.</h3>
        <p>
          Sana uygun bir etkinlik bulduğunda başvuru durumunu ve gönüllülük
          yolculuğunu burada takip edebilirsin.
        </p>
      </div>
      <Link className="secondary-button" href="/etkinlikler">
        Etkinlikleri keşfet
        <ArrowRight aria-hidden="true" size={17} />
      </Link>
    </article>
  );
}
