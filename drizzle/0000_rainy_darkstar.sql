CREATE TABLE `bildirimler` (
	`id` text PRIMARY KEY NOT NULL,
	`kullanici_id` text NOT NULL,
	`baslik` text NOT NULL,
	`aciklama` text NOT NULL,
	`baglanti` text,
	`okundu` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `bildirimler_kullanici_idx` ON `bildirimler` (`kullanici_id`);--> statement-breakpoint
CREATE INDEX `bildirimler_okundu_idx` ON `bildirimler` (`okundu`);--> statement-breakpoint
CREATE TABLE `etkinlik_dosyalari` (
	`id` text PRIMARY KEY NOT NULL,
	`etkinlik_id` text NOT NULL,
	`kategori` text NOT NULL,
	`orijinal_dosya_adi` text NOT NULL,
	`depolanan_dosya_adi` text NOT NULL,
	`dosya_yolu` text NOT NULL,
	`mime_type` text NOT NULL,
	`dosya_boyutu` integer NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `etkinlik_dosyalari_etkinlik_idx` ON `etkinlik_dosyalari` (`etkinlik_id`);--> statement-breakpoint
CREATE TABLE `etkinlikler` (
	`id` text PRIMARY KEY NOT NULL,
	`faaliyet_id` text NOT NULL,
	`faaliyet_adi` text NOT NULL,
	`ulusal_uluslararasi` text NOT NULL,
	`faaliyet_turu` text NOT NULL,
	`etkinlik_temasi` text NOT NULL,
	`baslama_tarihi` text NOT NULL,
	`kalite_kulturunu_yayginlastirma_amaci` integer NOT NULL,
	`yurt_disi_katilimci_sayisi` integer NOT NULL,
	`duzenleyen_birim` text NOT NULL,
	`faaliyet_yurutucusu` text NOT NULL,
	`kariyer_merkezi_faaliyeti` integer NOT NULL,
	`bagimlilikla_mucadele_faaliyeti` integer NOT NULL,
	`dezavantajli_gruplara_yonelik` integer NOT NULL,
	`sektor_is_birligi` integer NOT NULL,
	`yarisma_turu` text NOT NULL,
	`katilim_turu` text NOT NULL,
	`web_sayfasi_linki` text,
	`cikti_aciklamasi` text,
	`gonullu_kontenjani` integer DEFAULT 0,
	`organizator_id` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`organizator_id`) REFERENCES `organizator_profilleri`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `etkinlikler_faaliyet_id_idx` ON `etkinlikler` (`faaliyet_id`);--> statement-breakpoint
CREATE INDEX `etkinlikler_tema_idx` ON `etkinlikler` (`etkinlik_temasi`);--> statement-breakpoint
CREATE INDEX `etkinlikler_tarih_idx` ON `etkinlikler` (`baslama_tarihi`);--> statement-breakpoint
CREATE TABLE `gonullu_basvurulari` (
	`id` text PRIMARY KEY NOT NULL,
	`ogrenci_id` text NOT NULL,
	`etkinlik_id` text NOT NULL,
	`motivasyon_notu` text NOT NULL,
	`durum` text DEFAULT 'DEGERLENDIRMEDE' NOT NULL,
	`basvuru_tarihi` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`degerlendirilme_tarihi` text,
	`degerlendiren_organizator_id` text,
	FOREIGN KEY (`ogrenci_id`) REFERENCES `ogrenci_profilleri`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`degerlendiren_organizator_id`) REFERENCES `organizator_profilleri`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `basvuru_ogrenci_etkinlik_idx` ON `gonullu_basvurulari` (`ogrenci_id`,`etkinlik_id`);--> statement-breakpoint
CREATE INDEX `basvuru_etkinlik_idx` ON `gonullu_basvurulari` (`etkinlik_id`);--> statement-breakpoint
CREATE TABLE `ilgi_alanlari` (
	`id` text PRIMARY KEY NOT NULL,
	`ad` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ilgi_alanlari_ad_idx` ON `ilgi_alanlari` (`ad`);--> statement-breakpoint
CREATE TABLE `kullanicilar` (
	`id` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`ad_soyad` text NOT NULL,
	`rol` text DEFAULT 'OGRENCI' NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	`updated_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `kullanicilar_email_idx` ON `kullanicilar` (`email`);--> statement-breakpoint
CREATE TABLE `ogrenci_ilgi_alanlari` (
	`ogrenci_id` text NOT NULL,
	`ilgi_alani_id` text NOT NULL,
	PRIMARY KEY(`ogrenci_id`, `ilgi_alani_id`),
	FOREIGN KEY (`ogrenci_id`) REFERENCES `ogrenci_profilleri`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`ilgi_alani_id`) REFERENCES `ilgi_alanlari`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ogrenci_ilgi_ogrenci_idx` ON `ogrenci_ilgi_alanlari` (`ogrenci_id`);--> statement-breakpoint
CREATE TABLE `ogrenci_profilleri` (
	`id` text PRIMARY KEY NOT NULL,
	`kullanici_id` text NOT NULL,
	`ogrenci_no` text NOT NULL,
	`bolum` text NOT NULL,
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `organizator_profilleri` (
	`id` text PRIMARY KEY NOT NULL,
	`kullanici_id` text NOT NULL,
	`birim` text NOT NULL,
	`unvan` text,
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade
);
