CREATE TABLE `massMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`subject` varchar(255) NOT NULL,
	`body` text NOT NULL,
	`recipientType` enum('all','team','user','specific') NOT NULL,
	`recipientIds` text,
	`recipientCount` int NOT NULL,
	`sentBy` int NOT NULL,
	`sentAt` bigint NOT NULL,
	CONSTRAINT `massMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `massMessages` ADD CONSTRAINT `massMessages_sentBy_users_id_fk` FOREIGN KEY (`sentBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;