CREATE TABLE `challenge` (
	`id` text PRIMARY KEY NOT NULL,
	`seed` integer NOT NULL,
	`challengerId` text NOT NULL,
	`challengerItemId` text NOT NULL,
	`challengerRevision` integer NOT NULL,
	`opponentItemId` text NOT NULL,
	`opponentRevision` integer NOT NULL,
	`pairKey` text NOT NULL,
	`state` text NOT NULL,
	`createdAt` integer NOT NULL,
	`expiresAt` integer NOT NULL,
	FOREIGN KEY (`challengerId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`challengerItemId`,`challengerRevision`) REFERENCES `published_revision`(`itemId`,`number`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`opponentItemId`,`opponentRevision`) REFERENCES `published_revision`(`itemId`,`number`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "challenge_state_known" CHECK("challenge"."state" IN ('open', 'accepted', 'expired'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `challenge_seed_unique` ON `challenge` (`seed`);--> statement-breakpoint
CREATE TABLE `published_item` (
	`id` text PRIMARY KEY NOT NULL,
	`ownerId` text NOT NULL,
	`displayName` text NOT NULL,
	`appearanceJson` text NOT NULL,
	`visibility` text NOT NULL,
	`lifecycle` text NOT NULL,
	`moderation` text NOT NULL,
	`moderationReason` text,
	`currentRevision` integer NOT NULL,
	`createdAt` integer NOT NULL,
	`updatedAt` integer NOT NULL,
	FOREIGN KEY (`ownerId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "published_item_visibility_known" CHECK("published_item"."visibility" IN ('public', 'private')),
	CONSTRAINT "published_item_lifecycle_known" CHECK("published_item"."lifecycle" IN ('active', 'unpublished')),
	CONSTRAINT "published_item_moderation_known" CHECK("published_item"."moderation" IN ('visible', 'hidden', 'taken_down'))
);
--> statement-breakpoint
CREATE INDEX `published_item_created_at_id` ON `published_item` (`createdAt`,`id`);--> statement-breakpoint
CREATE INDEX `published_item_owner` ON `published_item` (`ownerId`);--> statement-breakpoint
CREATE TABLE `published_revision` (
	`itemId` text NOT NULL,
	`number` integer NOT NULL,
	`language` text NOT NULL,
	`source` text NOT NULL,
	`sourceHash` text NOT NULL,
	`forkItemId` text,
	`forkRevision` integer,
	`rating` integer DEFAULT 1200 NOT NULL,
	`publishedAt` integer NOT NULL,
	PRIMARY KEY(`itemId`, `number`),
	FOREIGN KEY (`itemId`) REFERENCES `published_item`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "published_revision_fork_pair" CHECK(("published_revision"."forkItemId" IS NULL) = ("published_revision"."forkRevision" IS NULL))
);
--> statement-breakpoint
CREATE INDEX `published_revision_rating_item` ON `published_revision` ("rating" desc,`itemId`);--> statement-breakpoint
CREATE TABLE `ranked_match` (
	`id` text PRIMARY KEY NOT NULL,
	`challengeId` text,
	`seed` integer NOT NULL,
	`challengerId` text NOT NULL,
	`opponentId` text,
	`challengerItemId` text NOT NULL,
	`challengerRevision` integer NOT NULL,
	`opponentItemId` text,
	`opponentRevision` integer,
	`pairKey` text NOT NULL,
	`engineVersion` text NOT NULL,
	`replayJson` text NOT NULL,
	`winner` text NOT NULL,
	`verification` text NOT NULL,
	`recheckMarked` integer DEFAULT false NOT NULL,
	`attempts` integer DEFAULT 0 NOT NULL,
	`submittedAt` integer NOT NULL,
	FOREIGN KEY (`challengeId`) REFERENCES `challenge`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`challengerId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`opponentId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "ranked_match_verification_known" CHECK("ranked_match"."verification" IN ('submitted', 'verified', 'voided'))
);
--> statement-breakpoint
CREATE INDEX `ranked_match_pair_submitted` ON `ranked_match` (`pairKey`,`submittedAt`);--> statement-breakpoint
CREATE UNIQUE INDEX `ranked_match_challenge_unique` ON `ranked_match` (`challengeId`);--> statement-breakpoint
CREATE UNIQUE INDEX `ranked_match_seed_unique` ON `ranked_match` (`seed`);--> statement-breakpoint
CREATE TABLE `rating_ledger` (
	`matchId` text NOT NULL,
	`itemId` text NOT NULL,
	`revision` integer NOT NULL,
	`before` integer NOT NULL,
	`delta` integer NOT NULL,
	`voided` integer DEFAULT false NOT NULL,
	PRIMARY KEY(`matchId`, `itemId`, `revision`),
	FOREIGN KEY (`matchId`) REFERENCES `ranked_match`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `report` (
	`id` text PRIMARY KEY NOT NULL,
	`reporterId` text NOT NULL,
	`targetKind` text NOT NULL,
	`targetId` text NOT NULL,
	`reasonCode` text NOT NULL,
	`createdAt` integer NOT NULL,
	FOREIGN KEY (`reporterId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	CONSTRAINT "report_target_kind_known" CHECK("report"."targetKind" IN ('item', 'handle'))
);
--> statement-breakpoint
CREATE UNIQUE INDEX `report_reporter_target_unique` ON `report` (`reporterId`,`targetKind`,`targetId`);--> statement-breakpoint
CREATE TABLE `source_claim` (
	`language` text NOT NULL,
	`sourceHash` text NOT NULL,
	`ownerId` text NOT NULL,
	`itemId` text NOT NULL,
	`revision` integer NOT NULL,
	PRIMARY KEY(`itemId`, `revision`),
	FOREIGN KEY (`language`,`sourceHash`,`ownerId`) REFERENCES `source_owner`(`language`,`sourceHash`,`ownerId`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`itemId`,`revision`) REFERENCES `published_revision`(`itemId`,`number`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `source_owner` (
	`language` text NOT NULL,
	`sourceHash` text NOT NULL,
	`ownerId` text NOT NULL,
	PRIMARY KEY(`language`, `sourceHash`),
	FOREIGN KEY (`ownerId`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `source_owner_language_hash_owner` ON `source_owner` (`language`,`sourceHash`,`ownerId`);--> statement-breakpoint
CREATE TABLE `takedown` (
	`id` text PRIMARY KEY NOT NULL,
	`publishedId` text NOT NULL,
	`at` integer NOT NULL,
	`reasonCode` text NOT NULL,
	`action` text NOT NULL,
	CONSTRAINT "takedown_action_known" CHECK("takedown"."action" IN ('takedown', 'restore'))
);
