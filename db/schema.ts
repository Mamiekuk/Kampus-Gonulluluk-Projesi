import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const testLoginAttempts = sqliteTable("test_login_attempts", {
  id: text("id").primaryKey(),
  attempts: integer("attempts").notNull(),
  expiresAt: integer("expires_at").notNull(),
});

export const kullanicilar = sqliteTable(
  "kullanicilar",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    adSoyad: text("ad_soyad").notNull(),
    rol: text("rol", {
      enum: ["OGRENCI", "ORGANIZATOR", "AKADEMIK_ONAYCI", "SUPER_ADMIN"],
    })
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
    zorluk: text("zorluk", { enum: ["easy", "medium", "hard"] }).notNull().default("medium"),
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
      enum: ["DEGERLENDIRMEDE", "ONAYLANDI", "YEDEK", "REDDEDILDI"],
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

export const etkinlikDegerlendirmeleri = sqliteTable(
  "etkinlik_degerlendirmeleri",
  {
    id: text("id").primaryKey(),
    ogrenciId: text("ogrenci_id")
      .notNull()
      .references(() => ogrenciProfilleri.id, { onDelete: "cascade" }),
    etkinlikId: text("etkinlik_id")
      .notNull()
      .references(() => etkinlikler.id, { onDelete: "cascade" }),
    organizasyonPuani: integer("organizasyon_puani").notNull(),
    ortamPuani: integer("ortam_puani").notNull(),
    yorum: text("yorum").notNull(),
    anonim: integer("anonim", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("degerlendirme_ogrenci_etkinlik_idx").on(
      table.ogrenciId,
      table.etkinlikId,
    ),
    index("degerlendirme_etkinlik_tarih_idx").on(
      table.etkinlikId,
      table.createdAt,
    ),
  ],
);

export const topluDuyurular = sqliteTable(
  "toplu_duyurular",
  {
    id: text("id").primaryKey(),
    etkinlikId: text("etkinlik_id")
      .notNull()
      .references(() => etkinlikler.id, { onDelete: "cascade" }),
    organizatorId: text("organizator_id")
      .notNull()
      .references(() => organizatorProfilleri.id, { onDelete: "cascade" }),
    baslik: text("baslik").notNull(),
    mesaj: text("mesaj").notNull(),
    kanallar: text("kanallar").notNull(),
    whatsappDavetLinki: text("whatsapp_davet_linki"),
    aliciSayisi: integer("alici_sayisi").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("toplu_duyuru_organizator_tarih_idx").on(
      table.organizatorId,
      table.createdAt,
    ),
    index("toplu_duyuru_etkinlik_idx").on(table.etkinlikId),
  ],
);

export const kampusGonderileri = sqliteTable(
  "kampus_gonderileri",
  {
    id: text("id").primaryKey(),
    yukleyenId: text("yukleyen_id")
      .notNull()
      .references(() => kullanicilar.id, { onDelete: "cascade" }),
    etkinlikId: text("etkinlik_id").references(() => etkinlikler.id, {
      onDelete: "set null",
    }),
    etkinlikAdi: text("etkinlik_adi").notNull(),
    deneyim: text("deneyim").notNull(),
    fotoYolu: text("foto_yolu"),
    anonim: integer("anonim", { mode: "boolean" }).notNull().default(false),
    becerilerJson: text("beceriler_json"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("kampus_gonderi_tarih_idx").on(table.createdAt),
    index("kampus_gonderi_etkinlik_idx").on(table.etkinlikId),
  ],
);

export const kullaniciBecerileri = sqliteTable(
  "kullanici_becerileri",
  {
    kullaniciId: text("kullanici_id")
      .notNull()
      .references(() => kullanicilar.id, { onDelete: "cascade" }),
    beceri: text("beceri").notNull(),
    kaynakEtkinlik: text("kaynak_etkinlik").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    primaryKey({ columns: [table.kullaniciId, table.beceri] }),
    index("kullanici_beceri_kullanici_idx").on(table.kullaniciId),
  ],
);

export const musaitlikler = sqliteTable(
  "musaitlikler",
  {
    id: text("id").primaryKey(),
    ogrenciId: text("ogrenci_id").notNull().references(() => ogrenciProfilleri.id, { onDelete: "cascade" }),
    gun: integer("gun").notNull(),
    baslangicSaati: text("baslangic_saati").notNull(),
    bitisSaati: text("bitis_saati").notNull(),
  },
  (table) => [index("musaitlik_ogrenci_gun_idx").on(table.ogrenciId, table.gun)],
);

export const aiOneriler = sqliteTable(
  "ai_oneriler",
  {
    id: text("id").primaryKey(),
    ogrenciId: text("ogrenci_id").notNull().references(() => ogrenciProfilleri.id, { onDelete: "cascade" }),
    etkinlikId: text("etkinlik_id").notNull().references(() => etkinlikler.id, { onDelete: "cascade" }),
    eslesmePuani: integer("eslesme_puani").notNull(),
    aciklama: text("aciklama").notNull(),
    haftaBaslangici: text("hafta_baslangici").notNull(),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("ai_oneri_ogrenci_etkinlik_hafta_idx").on(table.ogrenciId, table.etkinlikId, table.haftaBaslangici),
    index("ai_oneri_ogrenci_hafta_idx").on(table.ogrenciId, table.haftaBaslangici),
  ],
);

export const kulupler = sqliteTable(
  "kulupler",
  {
    id: text("id").primaryKey(),
    ad: text("ad").notNull(),
    slug: text("slug").notNull(),
    aciklama: text("aciklama"),
    kategori: text("kategori").notNull(),
    dogrulamaDurumu: text("dogrulama_durumu", { enum: ["BEKLIYOR", "DOGRULANDI", "REDDEDILDI"] }).notNull().default("BEKLIYOR"),
    yoneticiId: text("yonetici_id").references(() => kullanicilar.id),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("kulupler_slug_idx").on(table.slug), index("kulupler_dogrulama_idx").on(table.dogrulamaDurumu)],
);

export const akademikOnaylar = sqliteTable(
  "akademik_onaylar",
  {
    id: text("id").primaryKey(),
    etkinlikId: text("etkinlik_id").notNull().references(() => etkinlikler.id, { onDelete: "cascade" }),
    onayciId: text("onayci_id").references(() => kullanicilar.id),
    birim: text("birim").notNull(),
    durum: text("durum", { enum: ["BEKLIYOR", "INCELEMEDE", "REVIZYON", "ONAYLANDI", "REDDEDILDI"] }).notNull().default("BEKLIYOR"),
    notlar: text("notlar"),
    kararTarihi: text("karar_tarihi"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("akademik_onay_durum_birim_idx").on(table.durum, table.birim), index("akademik_onay_etkinlik_idx").on(table.etkinlikId)],
);

export const katilimKayitlari = sqliteTable(
  "katilim_kayitlari",
  {
    id: text("id").primaryKey(),
    ogrenciId: text("ogrenci_id").notNull().references(() => ogrenciProfilleri.id, { onDelete: "cascade" }),
    etkinlikId: text("etkinlik_id").notNull().references(() => etkinlikler.id, { onDelete: "cascade" }),
    gonullulukDakikasi: integer("gonulluluk_dakikasi").notNull(),
    dogrulayanId: text("dogrulayan_id").references(() => kullanicilar.id),
    dogrulamaTarihi: text("dogrulama_tarihi").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("katilim_ogrenci_etkinlik_idx").on(table.ogrenciId, table.etkinlikId), index("katilim_ogrenci_idx").on(table.ogrenciId)],
);

export const puanHareketleri = sqliteTable(
  "puan_hareketleri",
  {
    id: text("id").primaryKey(),
    kullaniciId: text("kullanici_id").notNull().references(() => kullanicilar.id, { onDelete: "cascade" }),
    tur: text("tur", { enum: ["KAZANIM", "HARCAMA", "IADE"] }).notNull(),
    puan: integer("puan").notNull(),
    aciklama: text("aciklama").notNull(),
    referansTuru: text("referans_turu"),
    referansId: text("referans_id"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("puan_kullanici_tarih_idx").on(table.kullaniciId, table.createdAt)],
);

export const oduller = sqliteTable(
  "oduller",
  {
    id: text("id").primaryKey(),
    ad: text("ad").notNull(),
    sponsor: text("sponsor").notNull(),
    puanBedeli: integer("puan_bedeli").notNull(),
    stok: integer("stok").notNull(),
    sonKullanimTarihi: text("son_kullanim_tarihi"),
    aktif: integer("aktif", { mode: "boolean" }).notNull().default(true),
  },
  (table) => [index("oduller_aktif_puan_idx").on(table.aktif, table.puanBedeli)],
);

export const odulTalepleri = sqliteTable(
  "odul_talepleri",
  {
    id: text("id").primaryKey(),
    kullaniciId: text("kullanici_id").notNull().references(() => kullanicilar.id, { onDelete: "cascade" }),
    odulId: text("odul_id").notNull().references(() => oduller.id),
    kuponKodu: text("kupon_kodu").notNull(),
    durum: text("durum", { enum: ["AKTIF", "KULLANILDI", "IPTAL"] }).notNull().default("AKTIF"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("odul_talep_kupon_idx").on(table.kuponKodu), index("odul_talep_kullanici_idx").on(table.kullaniciId)],
);

export const rozetler = sqliteTable("rozetler", {
  id: text("id").primaryKey(),
  ad: text("ad").notNull(),
  aciklama: text("aciklama").notNull(),
  ikon: text("ikon").notNull(),
});

export const kullaniciRozetleri = sqliteTable(
  "kullanici_rozetleri",
  {
    kullaniciId: text("kullanici_id").notNull().references(() => kullanicilar.id, { onDelete: "cascade" }),
    rozetId: text("rozet_id").notNull().references(() => rozetler.id, { onDelete: "cascade" }),
    kazanmaTarihi: text("kazanma_tarihi").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [primaryKey({ columns: [table.kullaniciId, table.rozetId] }), index("kullanici_rozet_kullanici_idx").on(table.kullaniciId)],
);

export const yolArkadasiGruplari = sqliteTable(
  "yol_arkadasi_gruplari",
  {
    id: text("id").primaryKey(),
    etkinlikId: text("etkinlik_id").notNull().references(() => etkinlikler.id, { onDelete: "cascade" }),
    olusturanId: text("olusturan_id").notNull().references(() => kullanicilar.id),
    bulusmaNoktasi: text("bulusma_noktasi").notNull(),
    bulusmaTarihi: text("bulusma_tarihi").notNull(),
    kapasite: integer("kapasite").notNull(),
  },
  (table) => [index("yol_grubu_etkinlik_tarih_idx").on(table.etkinlikId, table.bulusmaTarihi)],
);

export const yolArkadasiKatilimlari = sqliteTable(
  "yol_arkadasi_katilimlari",
  {
    grupId: text("grup_id").notNull().references(() => yolArkadasiGruplari.id, { onDelete: "cascade" }),
    kullaniciId: text("kullanici_id").notNull().references(() => kullanicilar.id, { onDelete: "cascade" }),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [primaryKey({ columns: [table.grupId, table.kullaniciId] })],
);

export const medyaIcerikleri = sqliteTable(
  "medya_icerikleri",
  {
    id: text("id").primaryKey(),
    etkinlikId: text("etkinlik_id").notNull().references(() => etkinlikler.id, { onDelete: "cascade" }),
    yukleyenId: text("yukleyen_id").notNull().references(() => kullanicilar.id),
    tur: text("tur", { enum: ["HIKAYE", "ALBUM_FOTOGRAFI", "ALBUM_VIDEOSU"] }).notNull(),
    r2Yolu: text("r2_yolu").notNull(),
    aciklama: text("aciklama"),
    expiresAt: text("expires_at"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("medya_etkinlik_tur_idx").on(table.etkinlikId, table.tur), index("medya_expires_idx").on(table.expiresAt)],
);

export const aktsRaporlari = sqliteTable(
  "akts_raporlari",
  {
    id: text("id").primaryKey(),
    ogrenciId: text("ogrenci_id").notNull().references(() => ogrenciProfilleri.id, { onDelete: "cascade" }),
    donem: text("donem").notNull(),
    toplamDakika: integer("toplam_dakika").notNull(),
    onerilenAkts: integer("onerilen_akts").notNull(),
    durum: text("durum", { enum: ["TASLAK", "ONAY_BEKLIYOR", "ONAYLANDI"] }).notNull().default("TASLAK"),
    onaylayanId: text("onaylayan_id").references(() => kullanicilar.id),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("akts_ogrenci_donem_idx").on(table.ogrenciId, table.donem), index("akts_durum_idx").on(table.durum)],
);
