CREATE TABLE `etkinlik_degerlendirmeleri` (
	`id` text PRIMARY KEY NOT NULL,
	`ogrenci_id` text NOT NULL,
	`etkinlik_id` text NOT NULL,
	`organizasyon_puani` integer NOT NULL,
	`ortam_puani` integer NOT NULL,
	`yorum` text NOT NULL,
	`anonim` integer DEFAULT true NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`ogrenci_id`) REFERENCES `ogrenci_profilleri`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `degerlendirme_ogrenci_etkinlik_idx` ON `etkinlik_degerlendirmeleri` (`ogrenci_id`,`etkinlik_id`);--> statement-breakpoint
CREATE INDEX `degerlendirme_etkinlik_tarih_idx` ON `etkinlik_degerlendirmeleri` (`etkinlik_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `kampus_gonderileri` (
	`id` text PRIMARY KEY NOT NULL,
	`yukleyen_id` text NOT NULL,
	`etkinlik_id` text,
	`etkinlik_adi` text NOT NULL,
	`deneyim` text NOT NULL,
	`foto_yolu` text,
	`anonim` integer DEFAULT false NOT NULL,
	`beceriler_json` text,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`yukleyen_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `kampus_gonderi_tarih_idx` ON `kampus_gonderileri` (`created_at`);--> statement-breakpoint
CREATE INDEX `kampus_gonderi_etkinlik_idx` ON `kampus_gonderileri` (`etkinlik_id`);--> statement-breakpoint
CREATE TABLE `kullanici_becerileri` (
	`kullanici_id` text NOT NULL,
	`beceri` text NOT NULL,
	`kaynak_etkinlik` text NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	PRIMARY KEY(`kullanici_id`, `beceri`),
	FOREIGN KEY (`kullanici_id`) REFERENCES `kullanicilar`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `kullanici_beceri_kullanici_idx` ON `kullanici_becerileri` (`kullanici_id`);--> statement-breakpoint
CREATE TABLE `toplu_duyurular` (
	`id` text PRIMARY KEY NOT NULL,
	`etkinlik_id` text NOT NULL,
	`organizator_id` text NOT NULL,
	`baslik` text NOT NULL,
	`mesaj` text NOT NULL,
	`kanallar` text NOT NULL,
	`whatsapp_davet_linki` text,
	`alici_sayisi` integer NOT NULL,
	`created_at` text DEFAULT CURRENT_TIMESTAMP NOT NULL,
	FOREIGN KEY (`etkinlik_id`) REFERENCES `etkinlikler`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`organizator_id`) REFERENCES `organizator_profilleri`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `toplu_duyuru_organizator_tarih_idx` ON `toplu_duyurular` (`organizator_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `toplu_duyuru_etkinlik_idx` ON `toplu_duyurular` (`etkinlik_id`);--> statement-breakpoint
PRAGMA optimize;
