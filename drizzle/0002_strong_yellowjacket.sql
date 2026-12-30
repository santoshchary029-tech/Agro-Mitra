CREATE TABLE `forum` (
	`id` text PRIMARY KEY NOT NULL,
	`author` text NOT NULL,
	`body` text NOT NULL,
	`parent` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `members` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `trades` (
	`id` text PRIMARY KEY NOT NULL,
	`listing` text NOT NULL,
	`seller` text NOT NULL,
	`buyer` text NOT NULL,
	`contact` text NOT NULL,
	`note` text NOT NULL,
	`amount` integer NOT NULL,
	`stage` text NOT NULL,
	`gateway` text,
	`receipt` text,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `by_buyer` ON `trades` (`buyer`,`created`);--> statement-breakpoint
CREATE INDEX `by_seller` ON `trades` (`seller`,`created`);