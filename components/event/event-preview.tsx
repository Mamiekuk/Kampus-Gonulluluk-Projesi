import { CalendarDays, CheckCircle2, FileText, Link2 } from "lucide-react";
import type { EventFormValues } from "@/lib/validations/event-schema";

export type EventFiles = {
  PROGRAM: File[];
  KATILIMCI_LISTESI: File[];
  AFIS_BROSUR: File[];
  ETKINLIK_CIKTISI: File[];
};

const yesNoLabels: Array<[keyof EventFormValues, string]> = [
  ["kaliteKulturunuYayginlastirmaAmaci", "Kalite kültürü amacı"],
  ["kariyerMerkeziFaaliyeti", "Kariyer merkezi faaliyeti"],
  ["bagimliliklaMucadeleFaaliyeti", "Bağımlılıkla mücadele"],
  ["dezavantajliGruplaraYonelik", "Dezavantajlı gruplara yönelik"],
  ["sektorIsBirligi", "Sektör iş birliği"],
];

export function EventPreview({
  values,
  files,
}: {
  values: EventFormValues;
  files: EventFiles;
}) {
  const fileCount = Object.values(files).reduce(
    (total, items) => total + items.length,
    0,
  );

  return (
    <div className="event-preview">
      <div className="preview-hero">
        <span className="preview-id">{values.faaliyetId || "Otomatik ID"}</span>
        <p>{values.etkinlikTemasi}</p>
        <h2>{values.faaliyetAdi}</h2>
        <div>
          <span>
            <CalendarDays aria-hidden="true" size={18} />
            {new Intl.DateTimeFormat("tr-TR", {
              dateStyle: "long",
            }).format(new Date(values.baslamaTarihi))}
          </span>
          <span>{values.duzenleyenBirim}</span>
        </div>
      </div>

      <div className="preview-grid">
        <section>
          <h3>Sınıflandırma</h3>
          <dl>
            <div>
              <dt>Kapsam</dt>
              <dd>{values.ulusalUluslararasi}</dd>
            </div>
            <div>
              <dt>Faaliyet türü</dt>
              <dd>{values.faaliyetTuru}</dd>
            </div>
            <div>
              <dt>Faaliyet yürütücüsü</dt>
              <dd>{values.faaliyetYurutucusu}</dd>
            </div>
            <div>
              <dt>Katılım türü</dt>
              <dd>{values.katilimTuru}</dd>
            </div>
            <div>
              <dt>Yarışma durumu</dt>
              <dd>{values.yarismaTuru}</dd>
            </div>
            <div>
              <dt>Yurt dışı katılımcı</dt>
              <dd>{values.yurtDisiKatilimciSayisi}</dd>
            </div>
          </dl>
        </section>
        <section>
          <h3>Kapsam seçimleri</h3>
          <ul className="preview-checks">
            {yesNoLabels.map(([key, label]) => (
              <li key={key}>
                <CheckCircle2 aria-hidden="true" size={17} />
                <span>{label}</span>
                <strong>{String(values[key])}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h3>Ek bilgi</h3>
          <div className="preview-extra">
            <p>
              <Link2 aria-hidden="true" size={17} />
              <span>
                <strong>Web sayfası</strong>
                {values.webSayfasiLinki || "Eklenmedi"}
              </span>
            </p>
            <p>
              <FileText aria-hidden="true" size={17} />
              <span>
                <strong>Etkinlik çıktıları</strong>
                {values.ciktiAciklamasi || "Metin açıklaması eklenmedi"}
              </span>
            </p>
          </div>
        </section>
        <section>
          <h3>Yüklenecek dosyalar · {fileCount}</h3>
          {fileCount ? (
            <ul className="preview-files">
              {Object.entries(files).flatMap(([category, items]) =>
                items.map((file) => (
                  <li key={`${category}-${file.name}`}>
                    <FileText aria-hidden="true" size={15} />
                    <span>{file.name}</span>
                    <small>{category.replaceAll("_", " ")}</small>
                  </li>
                )),
              )}
            </ul>
          ) : (
            <p className="empty-preview">Dosya eklenmedi.</p>
          )}
        </section>
      </div>
    </div>
  );
}
