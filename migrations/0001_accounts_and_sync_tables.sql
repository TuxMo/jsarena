CREATE TABLE `rateLimit` (
	`id` text PRIMARY KEY NOT NULL,
	`key` text NOT NULL,
	`count` integer NOT NULL,
	`lastRequest` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `player` (
	`userId` text PRIMARY KEY NOT NULL,
	`handle` text,
	`handleKey` text,
	`status` text NOT NULL,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "player_status_known" CHECK("player"."status" IN ('active', 'banned'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `player_handle_key_unique` ON `player` (`handleKey`);--> statement-breakpoint
CREATE TABLE `rate_event` (
	`id` text PRIMARY KEY NOT NULL,
	`userId` text NOT NULL,
	`bucket` text NOT NULL,
	`at` integer NOT NULL,
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `rate_event_user_bucket_at` ON `rate_event` (`userId`,`bucket`,`at`);--> statement-breakpoint
CREATE TABLE `draft` (
	`userId` text NOT NULL,
	`key` text NOT NULL,
	`schemaVersion` integer NOT NULL,
	`kind` text NOT NULL,
	`revision` integer NOT NULL,
	`forkItemId` text,
	`forkRevision` integer,
	`updatedAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `key`),
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "draft_fork_pair" CHECK(("draft"."forkItemId" IS NULL) = ("draft"."forkRevision" IS NULL))
);
--> statement-breakpoint
CREATE TABLE `draft_version` (
	`userId` text NOT NULL,
	`draftKey` text NOT NULL,
	`versionId` text NOT NULL,
	PRIMARY KEY(`userId`, `draftKey`, `versionId`),
	FOREIGN KEY (`userId`,`draftKey`) REFERENCES `draft`(`userId`,`key`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`userId`,`versionId`) REFERENCES `strategy_version`(`userId`,`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE TABLE `progress` (
	`userId` text NOT NULL,
	`key` text NOT NULL,
	`schemaVersion` integer NOT NULL,
	`payloadJson` text NOT NULL,
	`savedAt` integer NOT NULL,
	`contentHash` text NOT NULL,
	PRIMARY KEY(`userId`, `key`),
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `strategy_version` (
	`userId` text NOT NULL,
	`id` text NOT NULL,
	`language` text NOT NULL,
	`source` text NOT NULL,
	`metadataJson` text NOT NULL,
	`contentHash` text NOT NULL,
	`savedAt` integer NOT NULL,
	PRIMARY KEY(`userId`, `id`),
	FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
