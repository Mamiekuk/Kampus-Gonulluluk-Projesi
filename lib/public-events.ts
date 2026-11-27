import type { Etkinlik } from "@/lib/demo-data";

export type RecordedEventRow = {
  id: string;
  faaliyet_id: string;
  faaliyet_adi: string;
  baslama_tarihi: string;
  duzenleyen_birim: string;
  etkinlik_temasi: string;
  faaliyet_turu: string;
  cikti_aciklamasi: string | null;
  gonullu_kontenjani: number;
  approved_count?: number;
  zorluk?: "easy" | "medium" | "hard";
};

export function recordedSlug(activityId: string) {
  return `kayit-${activityId.toLocaleLowerCase("en-US")}`;
}

export function activityIdFromSlug(slug: string) {
  return /^kayit-t\d{5}$/.test(slug) ? slug.slice(6).toLocaleUpperCase("en-US") : null;
}

export function recordedEventToCard(row: RecordedEventRow): Etkinlik {
  const date = new Date(row.baslama_tarihi);
  const validDate = !Number.isNaN(date.getTime());
  const dateFormatter = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" });
  const timeFormatter = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
  const isoFormatter = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" });
  return {
    slug: recordedSlug(row.faaliyet_id),
    ad: row.faaliyet_adi,
    tarih: validDate ? dateFormatter.format(date) : "Tarih bilgisi bekleniyor",
    tarihIso: validDate ? isoFormatter.format(date) : "",
    saat: validDate ? timeFormatter.format(date) : "Saat bilgisi bekleniyor",
    konum: "Yer bilgisi organizatörden alınacak",
    tema: row.etkinlik_temasi,
    etiketler: [row.faaliyet_turu],
    dolu: Number(row.approved_count ?? 0),
    kontenjan: Number(row.gonullu_kontenjani ?? 0),
    aciklama: row.cikti_aciklamasi?.trim() || `${row.duzenleyen_birim} tarafından oluşturulan etkinlik kaydı.`,
    amac: "Organizatör bilgisi için etkinlik ekibiyle iletişime geçin.",
    cikti: row.cikti_aciklamasi?.trim() || "Çıktı bilgisi paylaşılmadı.",
    hedefKitle: "Katılım koşulları organizatör tarafından paylaşılacak.",
    katkı: "Etkinlik ayrıntıları organizatör tarafından paylaşılacak.",
  };
}
