CREATE TABLE `requestAnswers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestId` int NOT NULL,
	`questionId` int NOT NULL,
	`answer` text NOT NULL,
	`createdAt` bigint NOT NULL,
	CONSTRAINT `requestAnswers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `serviceQuestions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceType` enum('cobertura_jornalistica','cobertura_fotografica','gravacao_audiovisual','planejamento_estrategico','criacao_identidade_visual','divulgacao_redes_sociais','producao_videos','publicacao_site','divulgacao_servicos','divulgacao_eventos') NOT NULL,
	`question` text NOT NULL,
	`order` int NOT NULL DEFAULT 0,
	`required` int NOT NULL DEFAULT 0,
	`active` int NOT NULL DEFAULT 1,
	`createdAt` bigint NOT NULL,
	`createdBy` int NOT NULL,
	CONSTRAINT `serviceQuestions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `requestAnswers` ADD CONSTRAINT `requestAnswers_requestId_requests_id_fk` FOREIGN KEY (`requestId`) REFERENCES `requests`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `requestAnswers` ADD CONSTRAINT `requestAnswers_questionId_serviceQuestions_id_fk` FOREIGN KEY (`questionId`) REFERENCES `serviceQuestions`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `serviceQuestions` ADD CONSTRAINT `serviceQuestions_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `requestAnswers_requestId_idx` ON `requestAnswers` (`requestId`);--> statement-breakpoint
CREATE INDEX `requestAnswers_questionId_idx` ON `requestAnswers` (`questionId`);--> statement-breakpoint
CREATE INDEX `serviceQuestions_serviceType_idx` ON `serviceQuestions` (`serviceType`);--> statement-breakpoint
CREATE INDEX `serviceQuestions_serviceType_order_idx` ON `serviceQuestions` (`serviceType`,`order`);