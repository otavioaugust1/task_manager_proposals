CREATE TABLE `logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`usuario_id` int,
	`usuario_nome` varchar(100),
	`numero_proposta` varchar(64),
	`nome_tarefa` varchar(100),
	`acao` varchar(50),
	`data_hora` timestamp NOT NULL DEFAULT (now()),
	`ip_origem` varchar(45),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prazos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero_proposta` varchar(64) NOT NULL,
	`tarefa_origem` varchar(100) NOT NULL,
	`tarefa_destino` varchar(100) NOT NULL,
	`dias_prazo` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `prazos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `propostas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero_proposta` varchar(64) NOT NULL,
	`data_proposta` varchar(20),
	`entidade` text,
	`cnes` varchar(20),
	`cnpj` varchar(20),
	`status_percentual` int DEFAULT 0,
	`dias_decorridos` int DEFAULT 0,
	`atencao` varchar(20) DEFAULT 'NORMAL',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `propostas_id` PRIMARY KEY(`id`),
	CONSTRAINT `propostas_numero_proposta_unique` UNIQUE(`numero_proposta`)
);
--> statement-breakpoint
CREATE TABLE `tarefas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`numero_proposta` varchar(64) NOT NULL,
	`nome_tarefa` varchar(100) NOT NULL,
	`concluida` boolean DEFAULT false,
	`data_ultima_acao` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tarefas_id` PRIMARY KEY(`id`)
);
