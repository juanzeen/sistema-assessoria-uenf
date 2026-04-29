ALTER TABLE `users` ADD `whatsapp` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `funcao` enum('docente','servidor','funcionario','bolsista','estagiario');--> statement-breakpoint
ALTER TABLE `users` ADD `setor` text;--> statement-breakpoint
ALTER TABLE `users` ADD `chefiaImediataName` text;--> statement-breakpoint
ALTER TABLE `users` ADD `chefiaImediataEmail` varchar(320);--> statement-breakpoint
ALTER TABLE `users` ADD `profileCompleted` int DEFAULT 0 NOT NULL;