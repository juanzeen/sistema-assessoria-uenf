CREATE TABLE `userServicePermissions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`serviceType` enum('cobertura_fotografica','cobertura_video','design_grafico','assessoria_imprensa','redes_sociais','producao_conteudo','evento_institucional','comunicacao_interna','identidade_visual','outros') NOT NULL,
	`grantedAt` bigint NOT NULL,
	`grantedBy` int NOT NULL,
	CONSTRAINT `userServicePermissions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `userServicePermissions` ADD CONSTRAINT `userServicePermissions_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userServicePermissions` ADD CONSTRAINT `userServicePermissions_grantedBy_users_id_fk` FOREIGN KEY (`grantedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `userServicePermissions_userId_idx` ON `userServicePermissions` (`userId`);--> statement-breakpoint
CREATE INDEX `userServicePermissions_userId_serviceType_idx` ON `userServicePermissions` (`userId`,`serviceType`);