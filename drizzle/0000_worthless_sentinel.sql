CREATE TABLE `farm_books` (
	`owner` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`book` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `ai_usage` (
	`owner` text PRIMARY KEY NOT NULL,
	`minute` integer NOT NULL,
	`hits` integer NOT NULL
);
