ALTER TABLE `activityLog` ADD `previousStatus` enum('pending','assigned','in_progress','completed','cancelled');--> statement-breakpoint
ALTER TABLE `activityLog` ADD `newStatus` enum('pending','assigned','in_progress','completed','cancelled');--> statement-breakpoint
ALTER TABLE `activityLog` DROP COLUMN `requestStatus`;