CREATE TABLE `activityLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestId` int NOT NULL,
	`userId` int NOT NULL,
	`actionType` enum('created','assigned','co_assigned','status_changed','comment_added','completed') NOT NULL,
	`comment` text,
	`requestStatus` enum('pending','assigned','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
	`createdAt` bigint NOT NULL,
	CONSTRAINT `activityLog_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `assignments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requestId` int NOT NULL,
	`userId` int NOT NULL,
	`isPrimary` int NOT NULL DEFAULT 0,
	`assignedAt` bigint NOT NULL,
	CONSTRAINT `assignments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailConfig` (
	`id` int AUTO_INCREMENT NOT NULL,
	`serviceType` enum('cobertura_jornalistica','cobertura_fotografica','gravacao_audiovisual','planejamento_estrategico','criacao_identidade_visual','divulgacao_redes_sociais','producao_videos','publicacao_site','divulgacao_servicos','divulgacao_eventos') NOT NULL,
	`email` varchar(320) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `emailConfig_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailConfig_serviceType_unique` UNIQUE(`serviceType`)
);
--> statement-breakpoint
CREATE TABLE `requests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requesterId` int NOT NULL,
	`serviceType` enum('cobertura_jornalistica','cobertura_fotografica','gravacao_audiovisual','planejamento_estrategico','criacao_identidade_visual','divulgacao_redes_sociais','producao_videos','publicacao_site','divulgacao_servicos','divulgacao_eventos') NOT NULL,
	`description` text NOT NULL,
	`requestStatus` enum('pending','assigned','in_progress','completed','cancelled') NOT NULL DEFAULT 'pending',
	`createdAt` bigint NOT NULL,
	`updatedAt` bigint NOT NULL,
	`assignedAt` bigint,
	`completedAt` bigint,
	CONSTRAINT `requests_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('user','admin','team') NOT NULL DEFAULT 'user';--> statement-breakpoint
ALTER TABLE `users` ADD `department` text;