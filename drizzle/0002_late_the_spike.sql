CREATE TABLE `notificacoes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int NOT NULL,
	`usuario_email` varchar(320) NOT NULL,
	`numero_proposta` varchar(64) NOT NULL,
	`nome_tarefa` varchar(100) NOT NULL,
	`dias_parado` int NOT NULL,
	`ativo` boolean DEFAULT true,
	`ultima_notificacao` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `notificacoes_id` PRIMARY KEY(`id`)
);
