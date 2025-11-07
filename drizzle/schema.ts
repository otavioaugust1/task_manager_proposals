// Importação de funções e tipos do Drizzle ORM para definição de tabelas MySQL.
// Essas funções servem para mapear tipos TypeScript em colunas de banco de dados.
import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core"

/**
 * =========================
 * TABELA DE USUÁRIOS (users)
 * =========================
 * Essa tabela representa os usuários do sistema e é usada na autenticação.
 * Contém informações básicas, método de login e papéis (user/admin).
 */
export const users = mysqlTable("users", {
  /**
   * Chave primária da tabela.
   * Campo numérico auto-incrementado pelo banco de dados.
   * Usado para criar relacionamentos com outras tabelas (FK).
   */
  id: int("id").autoincrement().primaryKey(),

  /** Identificador único de autenticação (OpenID) retornado do provedor OAuth. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),

  /** Nome completo do usuário. */
  name: text("name"),

  /** E-mail do usuário, usado também para notificações e login. */
  email: varchar("email", { length: 320 }),

  /** Método de login (ex: Google, GitHub, etc.). */
  loginMethod: varchar("loginMethod", { length: 64 }),

  /** Papel do usuário no sistema: 'user' (padrão) ou 'admin'. */
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),

  /** Data e hora de criação do registro. */
  createdAt: timestamp("createdAt").defaultNow().notNull(),

  /** Data e hora da última atualização. Atualiza automaticamente via `onUpdateNow()`. */
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),

  /** Data e hora do último login do usuário. */
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
})

/** Tipos inferidos pelo Drizzle para seleção e inserção */
export type User = typeof users.$inferSelect
export type InsertUser = typeof users.$inferInsert

/**
 * ======================================
 * TABELA DE PROPOSTAS (propostas)
 * ======================================
 * Armazena informações de propostas importadas (por exemplo, de arquivos Parquet).
 * Cada registro representa uma proposta vinculada a uma entidade ou CNPJ.
 */
export const propostas = mysqlTable("propostas", {
  /** Identificador único (chave primária) */
  id: int("id").autoincrement().primaryKey(),

  /** Número da proposta — único no sistema */
  numeroProposta: varchar("numero_proposta", { length: 64 }).notNull().unique(),

  /** Data da proposta no formato string (ex: '2025-10-30') */
  dataProposta: varchar("data_proposta", { length: 20 }),

  /** Nome da entidade responsável pela proposta */
  entidade: text("entidade"),

  /** Código CNES da unidade (quando aplicável) */
  cnes: varchar("cnes", { length: 20 }),

  /** CNPJ da entidade proponente */
  cnpj: varchar("cnpj", { length: 20 }),

  /** Sigla da Unidade Federativa (UF) */
  uf: varchar("uf", { length: 2 }),

  /** Nome do município da entidade */
  municipio: text("municipio"),

  /** Percentual de conclusão da proposta (0 a 100) */
  statusPercentual: int("status_percentual").default(0),

  /** Quantidade de dias decorridos desde o início da proposta */
  diasDecorridos: int("dias_decorridos").default(0),

  /**
   * Nível de atenção da proposta — indica criticidade.
   * Pode assumir os valores: NORMAL, ATENCAO ou CRITICO.
   */
  atencao: varchar("atencao", { length: 20 }).default("NORMAL"),

  /** Datas de criação e atualização automáticas */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
})

export type Proposta = typeof propostas.$inferSelect
export type InsertProposta = typeof propostas.$inferInsert

/**
 * ======================================
 * TABELA DE TAREFAS (tarefas)
 * ======================================
 * Armazena as tarefas associadas a cada proposta.
 * Pode incluir tarefas em andamento, concluídas ou pendentes.
 */
export const tarefas = mysqlTable("tarefas", {
  /** Identificador da tarefa (chave primária) */
  id: int("id").autoincrement().primaryKey(),

  /** Número da proposta à qual a tarefa está vinculada */
  numeroProposta: varchar("numero_proposta", { length: 64 }).notNull(),

  /** Nome descritivo da tarefa (ex: “Analisar documentação”) */
  nomeTarefa: varchar("nome_tarefa", { length: 100 }).notNull(),

  /** Indica se a tarefa foi concluída (true/false) */
  concluida: boolean("concluida").default(false),

  /** Data da última ação executada nessa tarefa */
  dataUltimaAcao: timestamp("data_ultima_acao"),

  /** Datas de criação e atualização */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
})

export type Tarefa = typeof tarefas.$inferSelect
export type InsertTarefa = typeof tarefas.$inferInsert

/**
 * ======================================
 * TABELA DE LOGS (logs)
 * ======================================
 * Registra todas as ações realizadas pelos usuários no sistema.
 * Serve para auditoria e rastreabilidade.
 */
export const logs = mysqlTable("logs", {
  /** Identificador do log */
  id: int("id").autoincrement().primaryKey(),

  /** ID do usuário que realizou a ação */
  usuarioId: int("usuario_id"),

  /** Nome do usuário (salvo para evitar junções desnecessárias) */
  usuarioNome: varchar("usuario_nome", { length: 100 }),

  /** Número da proposta afetada pela ação */
  numeroProposta: varchar("numero_proposta", { length: 64 }),

  /** Nome da tarefa relacionada à ação (quando houver) */
  nomeTarefa: varchar("nome_tarefa", { length: 100 }),

  /**
   * Tipo de ação executada — exemplos:
   * MARCOU, DESMARCOU, ALTEROU, INCLUIU, REMOVEU
   */
  acao: varchar("acao", { length: 50 }),

  /** Data e hora em que a ação foi registrada */
  dataHora: timestamp("data_hora").defaultNow().notNull(),

  /** IP de origem do usuário — útil para auditoria e segurança */
  ipOrigem: varchar("ip_origem", { length: 45 }),

  /** Data de criação do registro */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
})

export type Log = typeof logs.$inferSelect
export type InsertLog = typeof logs.$inferInsert

/**
 * ======================================
 * TABELA DE PRAZOS (prazos)
 * ======================================
 * Define os intervalos esperados entre tarefas (controle administrativo).
 * Permite medir o tempo entre etapas de uma proposta.
 */
export const prazos = mysqlTable("prazos", {
  id: int("id").autoincrement().primaryKey(),

  /** Número da proposta à qual o prazo pertence */
  numeroProposta: varchar("numero_proposta", { length: 64 }).notNull(),

  /** Tarefa de origem (inicial do intervalo) */
  tarefaOrigem: varchar("tarefa_origem", { length: 100 }).notNull(),

  /** Tarefa de destino (final do intervalo) */
  tarefaDestino: varchar("tarefa_destino", { length: 100 }).notNull(),

  /** Quantidade de dias de prazo entre as tarefas */
  diasPrazo: int("dias_prazo").notNull(),

  /** Datas de criação e atualização */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
})

export type Prazo = typeof prazos.$inferSelect
export type InsertPrazo = typeof prazos.$inferInsert

/**
 * ======================================
 * TABELA DE NOTIFICAÇÕES (notificacoes)
 * ======================================
 * Controla alertas e histórico de notificações enviadas aos usuários.
 * Serve para avisar quando uma tarefa ultrapassa determinado limite de dias parada.
 */
export const notificacoes = mysqlTable("notificacoes", {
  /** Identificador da notificação */
  id: int("id").autoincrement().primaryKey(),

  /** ID do usuário que recebe a notificação */
  usuarioId: int("usuario_id").notNull(),

  /** E-mail do usuário para envio do alerta */
  usuarioEmail: varchar("usuario_email", { length: 320 }).notNull(),

  /** Número da proposta vinculada ao alerta */
  numeroProposta: varchar("numero_proposta", { length: 64 }).notNull(),

  /** Nome da tarefa que gerou a notificação */
  nomeTarefa: varchar("nome_tarefa", { length: 100 }).notNull(),

  /**
   * Número de dias que a tarefa ficou parada.
   * Usado como critério para envio do alerta.
   */
  diasParado: int("dias_parado").notNull(),

  /** Define se a notificação está ativa ou foi desativada */
  ativo: boolean("ativo").default(true),

  /** Data e hora da última notificação enviada */
  ultimaNotificacao: timestamp("ultima_notificacao"),

  /** Datas de criação e atualização */
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
})

export type Notificacao = typeof notificacoes.$inferSelect
export type InsertNotificacao = typeof notificacoes.$inferInsert
