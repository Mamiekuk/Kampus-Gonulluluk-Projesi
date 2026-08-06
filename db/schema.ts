import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const kullanicilar = sqliteTable(
  "kullanicilar",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    adSoyad: text("ad_soyad").notNull(),
    rol: text("rol", { enum: ["OGRENCI", "ORGANIZATOR", "YONETICI"] })
      .notNull()
      .default("OGRENCI"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("kullanicilar_email_idx").on(table.email)],
);

export const ogrenciProfilleri = sqliteTable("ogrenci_profilleri", {
  id: text("id").primaryKey(),
  kullaniciId: text("kullanici_id")
    .notNull()
    .references(() => kullanicilar.id, { onDelete: "cascade" }),
  ogrenciNo: text("ogrenci_no").notNull(),
  bolum: text("bolum").notNull(),
});

export const organizatorProfilleri = sqliteTable("organizator_profilleri", {
  id: text("id").primaryKey(),
  kullaniciId: text("kullanici_id")
    .notNull()
    .references(() => kullanicilar.id, { onDelete: "cascade" }),
  birim: text("birim").notNull(),
  unvan: text("unvan"),
});

export const ilgiAlanlari = sqliteTable(
  "ilgi_alanlari",
  {
    id: text("id").primaryKey(),
    ad: text("ad").notNull(),
  },
  (table) => [uniqueIndex("ilgi_alanlari_ad_idx").on(table.ad)],
);

export const ogrenciIlgiAlanlari = sqliteTable(
  "ogrenci_ilgi_alanlari",
  {
    ogrenciId: text("ogrenci_id")
      .notNull()
      .references(() => ogrenciProfilleri.id, { onDelete: "cascade" }),
    ilgiAlaniId: text("ilgi_alani_id")
      .notNull()
      .references(() => ilgiAlanlari.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.ogrenciId, table.ilgiAlaniId] }),
    index("ogrenci_ilgi_ogrenci_idx").on(table.ogrenciId),
  ],
);

export const etkinlikler = sqliteTable(
  "etkinlikler",
  {
    id: text("id").primaryKey(),
    faaliyetId: text("faaliyet_id").notNull(),
    faaliyetAdi: text("faaliyet_adi").notNull(),
    ulusalUluslararasi: text("ulusal_uluslararasi", {
      enum: ["Ulusal", "Uluslararası"],
    }).notNull(),
    faaliyetTuru: text("faaliyet_turu").notNull(),
    etkinlikTemasi: text("etkinlik_temasi").notNull(),
    baslamaTarihi: text("baslama_tarihi").notNull(),
    kaliteKulturunuYayginlastirmaAmaci: integer(
      "kalite_kulturunu_yayginlastirma_amaci",
      { mode: "boolean" },
    ).notNull(),
    yurtDisiKatilimciSayisi: integer(
      "yurt_disi_katilimci_sayisi",
    ).notNull(),
    duzenleyenBirim: text("duzenleyen_birim").notNull(),
    faaliyetYurutucusu: text("faaliyet_yurutucusu").notNull(),
    kariyerMerkeziFaaliyeti: integer("kariyer_merkezi_faaliyeti", {
      mode: "boolean",
    }).notNull(),
    bagimliliklaMucadeleFaaliyeti: integer(
      "bagimlilikla_mucadele_faaliyeti",
      { mode: "boolean" },
    ).notNull(),
    dezavantajliGruplaraYonelik: integer(
      "dezavantajli_gruplara_yonelik",
      { mode: "boolean" },
    ).notNull(),
    sektorIsBirligi: integer("sektor_is_birligi", {
      mode: "boolean",
    }).notNull(),
    yarismaTuru: text("yarisma_turu").notNull(),
    katilimTuru: text("katilim_turu").notNull(),
    webSayfasiLinki: text("web_sayfasi_linki"),
    ciktiAciklamasi: text("cikti_aciklamasi"),
    gonulluKontenjani: integer("gonullu_kontenjani").default(0),
    organizatorId: text("organizator_id").references(
      () => organizatorProfilleri.id,
    ),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("etkinlikler_faaliyet_id_idx").on(table.faaliyetId),
    index("etkinlikler_tema_idx").on(table.etkinlikTemasi),
    index("etkinlikler_tarih_idx").on(table.baslamaTarihi),
  ],
);

export const etkinlikDosyalari = sqliteTable(
  "etkinlik_dosyalari",
  {
    id: text("id").primaryKey(),
    etkinlikId: text("etkinlik_id")
      .notNull()
      .references(() => etkinlikler.id, { onDelete: "cascade" }),
    kategori: text("kategori", {
      enum: [
        "PROGRAM",
        "KATILIMCI_LISTESI",
        "AFIS_BROSUR",
        "ETKINLIK_CIKTISI",
      ],
    }).notNull(),
    orijinalDosyaAdi: text("orijinal_dosya_adi").notNull(),
    depolananDosyaAdi: text("depolanan_dosya_adi").notNull(),
    dosyaYolu: text("dosya_yolu").notNull(),
    mimeType: text("mime_type").notNull(),
    dosyaBoyutu: integer("dosya_boyutu").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("etkinlik_dosyalari_etkinlik_idx").on(table.etkinlikId)],
);

export const gonulluBasvurulari = sqliteTable(
  "gonullu_basvurulari",
  {
    id: text("id").primaryKey(),
    ogrenciId: text("ogrenci_id")
      .notNull()
      .references(() => ogrenciProfilleri.id, { onDelete: "cascade" }),
    etkinlikId: text("etkinlik_id")
      .notNull()
      .references(() => etkinlikler.id, { onDelete: "cascade" }),
    motivasyonNotu: text("motivasyon_notu").notNull(),
    durum: text("durum", {
      enum: ["DEGERLENDIRMEDE", "ONAYLANDI", "REDDEDILDI"],
    })
      .notNull()
      .default("DEGERLENDIRMEDE"),
    basvuruTarihi: text("basvuru_tarihi")
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    degerlendirilmeTarihi: text("degerlendirilme_tarihi"),
    degerlendirenOrganizatorId: text(
      "degerlendiren_organizator_id",
    ).references(() => organizatorProfilleri.id),
  },
  (table) => [
    uniqueIndex("basvuru_ogrenci_etkinlik_idx").on(
      table.ogrenciId,
      table.etkinlikId,
    ),
    index("basvuru_etkinlik_idx").on(table.etkinlikId),
  ],
);

export const bildirimler = sqliteTable(
  "bildirimler",
  {
    id: text("id").primaryKey(),
    kullaniciId: text("kullanici_id")
      .notNull()
      .references(() => kullanicilar.id, { onDelete: "cascade" }),
    baslik: text("baslik").notNull(),
    aciklama: text("aciklama").notNull(),
    baglanti: text("baglanti"),
    okundu: integer("okundu", { mode: "boolean" }).notNull().default(false),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("bildirimler_kullanici_idx").on(table.kullaniciId),
    index("bildirimler_okundu_idx").on(table.okundu),
  ],
);
