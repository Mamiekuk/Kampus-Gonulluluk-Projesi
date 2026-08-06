CREATE TABLE `ai_oneriler` (
	`id` text PRIMARY KEY NOT NULL,
	`ogrenci_id` text NOT NULL,
	`etkinlik_id` text NOT NULL,
	`eslesme_puani` integer NOT NULL,
	`aciklama` text NOT NULL,
	`hafta_baslangici` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`ogrenci_id`) REFERENCES `ogrenci_profilleri`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ai_oneri_ogrenci_etkinlik_hafta_idx` ON `ai_oneriler` (`ogrenci_id`,`etkinlik_id`,`hafta_baslangici`);--> statement-breakpoint
CREATE INDEX `ai_oneri_ogrenci_hafta_idx` ON `ai_oneriler` (`ogrenci_id`,`hafta_baslangici`);--> statement-breakpoint
CREATE TABLE `akademik_onaylar` (
	`id` text PRIMARY KEY NOT NULL,
	`etkinlik_id` text NOT NULL,
	`onayci_id` text,
	`birim` text NOT NULL,
	`durum` text DEFAULT 'BEKLIYOR' NOT NULL,
	`notlar` text,
	`karar_tarihi` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`onayci_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `akademik_onay_durum_birim_idx` ON `akademik_onaylar` (`durum`,`birim`);--> statement-breakpoint
CREATE INDEX `akademik_onay_etkinlik_idx` ON `akademik_onaylar` (`etkinlik_id`);--> statement-breakpoint
CREATE TABLE `akts_raporlari` (
	`id` text PRIMARY KEY NOT NULL,
	`ogrenci_id` text NOT NULL,
	`donem` text NOT NULL,
	`toplam_dakika` integer NOT NULL,
	`onerilen_akts` integer NOT NULL,
	`durum` text DEFAULT 'TASLAK' NOT NULL,
	`onaylayan_id` text,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`ogrenci_id`) REFERENCES `ogrenci_profilleri`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`onaylayan_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `akts_ogrenci_donem_idx` ON `akts_raporlari` (`ogrenci_id`,`donem`);--> statement-breakpoint
CREATE INDEX `akts_durum_idx` ON `akts_raporlari` (`durum`);--> statement-breakpoint
CREATE TABLE `katilim_kayitlari` (
	`id` text PRIMARY KEY NOT NULL,
	`ogrenci_id` text NOT NULL,
	`etkinlik_id` text NOT NULL,
	`gonulluluk_dakikasi` integer NOT NULL,
	`dogrulayan_id` text,
	`dogrulama_tarihi` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`ogrenci_id`) REFERENCES `ogrenci_profilleri`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`dogrulayan_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `katilim_ogrenci_etkinlik_idx` ON `katilim_kayitlari` (`ogrenci_id`,`etkinlik_id`);--> statement-breakpoint
CREATE INDEX `katilim_ogrenci_idx` ON `katilim_kayitlari` (`ogrenci_id`);--> statement-breakpoint
CREATE TABLE `kullanici_rozetleri` (
	`kullanici_id` text NOT NULL,
	`rozet_id` text NOT NULL,
	`kazanma_tarihi` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`kullanici_id`, `rozet_id`),
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`rozet_id`) REFERENCES `rozetler`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `kullanici_rozet_kullanici_idx` ON `kullanici_rozetleri` (`kullanici_id`);--> statement-breakpoint
CREATE TABLE `kulupler` (
	`id` text PRIMARY KEY NOT NULL,
	`ad` text NOT NULL,
	`slug` text NOT NULL,
	`aciklama` text,
	`kategori` text NOT NULL,
	`dogrulama_durumu` text DEFAULT 'BEKLIYOR' NOT NULL,
	`yonetici_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`yonetici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kulupler_slug_idx` ON `kulupler` (`slug`);--> statement-breakpoint
CREATE INDEX `kulupler_dogrulama_idx` ON `kulupler` (`dogrulama_durumu`);--> statement-breakpoint
CREATE TABLE `medya_icerikleri` (
	`id` text PRIMARY KEY NOT NULL,
	`etkinlik_id` text NOT NULL,
	`yukleyen_id` text NOT NULL,
	`tur` text NOT NULL,
	`r2_yolu` text NOT NULL,
	`aciklama` text,
	`expires_at` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`yukleyen_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `medya_etkinlik_tur_idx` ON `medya_icerikleri` (`etkinlik_id`,`tur`);--> statement-breakpoint
CREATE INDEX `medya_expires_idx` ON `medya_icerikleri` (`expires_at`);--> statement-breakpoint
CREATE TABLE `musaitlikler` (
	`id` text PRIMARY KEY NOT NULL,
	`ogrenci_id` text NOT NULL,
	`gun` integer NOT NULL,
	`baslangic_saati` text NOT NULL,
	`bitis_saati` text NOT NULL,
	FOREIGN KEY (`ogrenci_id`) REFERENCES `ogrenci_profilleri`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `musaitlik_ogrenci_gun_idx` ON `musaitlikler` (`ogrenci_id`,`gun`);--> statement-breakpoint
CREATE TABLE `odul_talepleri` (
	`id` text PRIMARY KEY NOT NULL,
	`kullanici_id` text NOT NULL,
	`odul_id` text NOT NULL,
	`kupon_kodu` text NOT NULL,
	`durum` text DEFAULT 'AKTIF' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`odul_id`) REFERENCES `oduller`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `odul_talep_kupon_idx` ON `odul_talepleri` (`kupon_kodu`);--> statement-breakpoint
CREATE INDEX `odul_talep_kullanici_idx` ON `odul_talepleri` (`kullanici_id`);--> statement-breakpoint
CREATE TABLE `oduller` (
	`id` text PRIMARY KEY NOT NULL,
	`ad` text NOT NULL,
	`sponsor` text NOT NULL,
	`puan_bedeli` integer NOT NULL,
	`stok` integer NOT NULL,
	`son_kullanim_tarihi` text,
	`aktif` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE INDEX `oduller_aktif_puan_idx` ON `oduller` (`aktif`,`puan_bedeli`);--> statement-breakpoint
CREATE TABLE `puan_hareketleri` (
	`id` text PRIMARY KEY NOT NULL,
	`kullanici_id` text NOT NULL,
	`tur` text NOT NULL,
	`puan` integer NOT NULL,
	`aciklama` text NOT NULL,
	`referans_turu` text,
	`referans_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `puan_kullanici_tarih_idx` ON `puan_hareketleri` (`kullanici_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `rozetler` (
	`id` text PRIMARY KEY NOT NULL,
	`ad` text NOT NULL,
	`aciklama` text NOT NULL,
	`ikon` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `yol_arkadasi_gruplari` (
	`id` text PRIMARY KEY NOT NULL,
	`etkinlik_id` text NOT NULL,
	`olusturan_id` text NOT NULL,
	`bulusma_noktasi` text NOT NULL,
	`bulusma_tarihi` text NOT NULL,
	`kapasite` integer NOT NULL,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`olusturan_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `yol_grubu_etkinlik_tarih_idx` ON `yol_arkadasi_gruplari` (`etkinlik_id`,`bulusma_tarihi`);--> statement-breakpoint
CREATE TABLE `yol_arkadasi_katilimlari` (
	`grup_id` text NOT NULL,
	`kullanici_id` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`grup_id`, `kullanici_id`),
	FOREIGN KEY (`grup_id`) REFERENCES `yol_arkadasi_gruplari`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
PRAGMA optimize;
