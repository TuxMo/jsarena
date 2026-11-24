DROP INDEX `published_item_owner_name_active`;--> statement-breakpoint
CREATE UNIQUE INDEX `published_item_owner_name` ON `published_item` (`ownerId`,`displayNameKey`);