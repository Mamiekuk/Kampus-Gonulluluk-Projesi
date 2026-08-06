import { z } from "zod";
import {
  etkinlikTemasiOptions,
  faaliyetTuruOptions,
  faaliyetYurutucusuOptions,
  katilimTuruOptions,
  ulusalUluslararasiOptions,
  yarismaTuruOptions,
} from "@/lib/event-options";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => value || undefined);

const evetHayirSchema = z.enum(["Evet", "Hayır"], {
  error: "Lütfen Evet veya Hayır seçin.",
});

export const eventSchema = z.object({
  // Excel sütunu: Toplantı / Faaliyet ID
  faaliyetId: z
    .string()
    .trim()
    .regex(/^T\d{5}$/, "ID, T00024 biçiminde olmalıdır.")
    .optional()
    .or(z.literal("")),
  // Excel sütunu: Toplantının / Faaliyetin Adı
  faaliyetAdi: z
    .string()
    .trim()
    .min(3, "Faaliyet adı en az 3 karakter olmalıdır."),
  // Excel sütunu: Ulusal / Uluslararası
  ulusalUluslararasi: z.enum(ulusalUluslararasiOptions, {
    error: "Kapsam seçimi zorunludur.",
  }),
  // Excel sütunu: Faaliyet Türü
  faaliyetTuru: z.enum(faaliyetTuruOptions, {
    error: "Faaliyet türü seçimi zorunludur.",
  }),
  // Excel sütunu: Etkinlik Teması
  etkinlikTemasi: z.enum(etkinlikTemasiOptions, {
    error: "Etkinlik teması seçimi zorunludur.",
  }),
  // Excel sütunu: Başlama Tarihi
  baslamaTarihi: z
    .string()
    .min(1, "Başlama tarihi zorunludur.")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Geçerli bir tarih seçin."),
  // Excel sütunu: Kalite Kültürünü Yaygınlaştırma Amacı Var Mı?
  kaliteKulturunuYayginlastirmaAmaci: evetHayirSchema,
  // Excel sütunu: Yurt Dışından Katılımcı Sayısı
  yurtDisiKatilimciSayisi: z.coerce
    .number({ error: "Katılımcı sayısı zorunludur." })
    .int("Tam sayı girilmelidir.")
    .min(0, "Katılımcı sayısı negatif olamaz."),
  // Excel sütunu: Düzenleyen Birim
  duzenleyenBirim: z.string().trim().min(2, "Düzenleyen birim zorunludur."),
  // Excel sütunu: Faaliyet Yürütücüsü
  faaliyetYurutucusu: z.enum(faaliyetYurutucusuOptions, {
    error: "Faaliyet yürütücüsü seçimi zorunludur.",
  }),
  // Excel sütunu: Kariyer Merkezi Faaliyeti Mi?
  kariyerMerkeziFaaliyeti: evetHayirSchema,
  // Excel sütunu: Bağımlılıkla Mücadele Kapsamında Bir Faaliyet Mi?
  bagimliliklaMucadeleFaaliyeti: evetHayirSchema,
  // Excel sütunu: Dezavantajlı Gruplara Yönelik Faaliyet Mi?
  dezavantajliGruplaraYonelik: evetHayirSchema,
  // Excel sütunu: Sektör İş Birliği Var Mı?
  sektorIsBirligi: evetHayirSchema,
  // Excel sütunu: Etkinlik Yarışma İçeriyor Mu?
  yarismaTuru: z.enum(yarismaTuruOptions, {
    error: "Yarışma türü seçimi zorunludur.",
  }),
  // Excel sütunu: Katılım Türü
  katilimTuru: z.enum(katilimTuruOptions, {
    error: "Katılım türü seçimi zorunludur.",
  }),
  webSayfasiLinki: optionalText.refine(
    (value) => !value || /^https?:\/\/.+/i.test(value),
    "Geçerli bir web adresi girin.",
  ),
  ciktiAciklamasi: optionalText,
  gonulluKontenjani: z.coerce.number().int().min(0).default(0),
});

export type EventFormValues = z.infer<typeof eventSchema>;

export const eventApiSchema = eventSchema.transform((value) => ({
  ...value,
  faaliyetId: value.faaliyetId || undefined,
  kaliteKulturunuYayginlastirmaAmaci:
    value.kaliteKulturunuYayginlastirmaAmaci === "Evet",
  kariyerMerkeziFaaliyeti: value.kariyerMerkeziFaaliyeti === "Evet",
  bagimliliklaMucadeleFaaliyeti:
    value.bagimliliklaMucadeleFaaliyeti === "Evet",
  dezavantajliGruplaraYonelik:
    value.dezavantajliGruplaraYonelik === "Evet",
  sektorIsBirligi: value.sektorIsBirligi === "Evet",
}));
