CREATE TABLE `test_login_attempts` (
	`id` text PRIMARY KEY NOT NULL,
	`attempts` integer NOT NULL,
	`expires_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `etkinlikler` ADD `zorluk` text DEFAULT 'medium' NOT NULL;