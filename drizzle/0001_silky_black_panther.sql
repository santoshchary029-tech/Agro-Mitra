CREATE TABLE `offers` (
	`id` text PRIMARY KEY NOT NULL,
	`produce` text NOT NULL,
	`buyer` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`price` integer NOT NULL,
	`created` integer NOT NULL,
	`declined` integer NOT NULL,
	FOREIGN KEY (`produce`) REFERENCES `produce`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `one_offer` ON `offers` (`produce`,`buyer`);--> statement-breakpoint
CREATE INDEX `buyer_market` ON `offers` (`buyer`,`created`);--> statement-breakpoint
CREATE TABLE `produce` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`crop` text NOT NULL,
	`category` text NOT NULL,
	`units` text NOT NULL,
	`quantity` integer NOT NULL,
	`price` integer NOT NULL,
	`area` text NOT NULL,
	`description` text NOT NULL,
	`photo` integer NOT NULL,
	`created` integer NOT NULL,
	`state` text NOT NULL,
	`chosen` text
);
--> statement-breakpoint
CREATE INDEX `by_market_date` ON `produce` (`state`,`created`);--> statement-breakpoint
CREATE INDEX `seller_market` ON `produce` (`owner`,`created`);