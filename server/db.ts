import { eq, and, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
// Importa os tipos e tabelas definidos no schema principal do banco
import { 
  InsertUser, users, 
  propostas, InsertProposta, 
  tarefas, InsertTarefa, 
  logs, InsertLog, 
  prazos, InsertPrazo, 
  notificacoes, InsertNotificacao, Notificacao 
} from "../drizzle/schema";
import { ENV } from './_core/env';
import { notifyOwner } from './_core/notification';

// Instância global do banco, criada apenas uma vez (lazy initialization)
let _db: ReturnType<typeof drizzle> | null = null;

/**
 * Cria e retorna uma instância do banco de dados Drizzle.
 * Se o banco já foi inicializado anteriormente, apenas retorna a conexão existente.
 * Caso não exista, tenta criar uma nova conexão usando a variável DATABASE_URL.
 */
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Falha ao conectar:", error);
      _db = null;
    }
  }
  return _db;
}

/**
 * Insere ou atualiza um usuário com base no openId (chave única).
 * Caso o usuário já exista, atualiza seus dados. Caso contrário, cria um novo.
 */
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId é obrigatório para o upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Não foi possível atualizar/inserir: banco indisponível");
    return;
  }

  try {
    // Cria objetos base para inserção e atualização
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};

    // Campos de texto opcionais do usuário
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    // Função auxiliar para normalizar valores nulos
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    // Atualiza última data de login e papel (role)
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      // Define automaticamente como admin se for o dono configurado
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    // Insere ou atualiza (UPSERT)
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Falha ao inserir/atualizar usuário:", error);
    throw error;
  }
}

/** Busca um usuário pelo identificador OpenID */
export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/** Busca um usuário pelo ID numérico */
export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/** Retorna todos os usuários cadastrados */
export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(users);
}

/** Atualiza o papel (role) de um usuário */
export async function updateUserRole(userId: number, role: "admin" | "user") {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

/* ============================
   🔹 CONSULTAS DE PROPOSTAS
   ============================ */

/** Busca uma proposta específica pelo número */
export async function getProposta(numeroProposta: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(propostas).where(eq(propostas.numeroProposta, numeroProposta)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/** Retorna todas as propostas cadastradas */
export async function getAllPropostas() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(propostas);
}

/** Cria uma nova proposta */
export async function createProposta(data: InsertProposta) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.insert(propostas).values(data);
}

/** Atualiza informações de uma proposta existente */
export async function updateProposta(numeroProposta: string, data: Partial<InsertProposta>) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.update(propostas).set(data).where(eq(propostas.numeroProposta, numeroProposta));
}

/* ============================
   🔹 CONSULTAS DE TAREFAS
   ============================ */

/** Busca todas as tarefas relacionadas a uma proposta */
export async function getTarefasByProposta(numeroProposta: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(tarefas).where(eq(tarefas.numeroProposta, numeroProposta));
}

/** Cria uma nova tarefa vinculada a uma proposta */
export async function createTarefa(data: InsertTarefa) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.insert(tarefas).values(data);
}

/** Atualiza uma tarefa existente */
export async function updateTarefa(id: number, data: Partial<InsertTarefa>) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.update(tarefas).set(data).where(eq(tarefas.id, id));
}

/** Exclui uma tarefa do banco */
export async function deleteTarefa(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.delete(tarefas).where(eq(tarefas.id, id));
}

/* ============================
   🔹 LOGS DE ATIVIDADE
   ============================ */

/** Registra uma nova entrada de log (ação do usuário) */
export async function createLog(data: InsertLog) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.insert(logs).values(data);
}

/** Retorna todos os logs de uma proposta específica */
export async function getLogsByProposta(numeroProposta: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(logs).where(eq(logs.numeroProposta, numeroProposta));
}

/* ============================
   🔹 PRAZOS ENTRE TAREFAS
   ============================ */

export async function getPrazosByProposta(numeroProposta: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(prazos).where(eq(prazos.numeroProposta, numeroProposta));
}

/** Cria um novo prazo entre duas tarefas */
export async function createPrazo(data: InsertPrazo) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.insert(prazos).values(data);
}

/** Atualiza um prazo existente */
export async function updatePrazo(id: number, data: Partial<InsertPrazo>) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.update(prazos).set(data).where(eq(prazos.id, id));
}

/** Remove um prazo do banco */
export async function deletePrazo(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.delete(prazos).where(eq(prazos.id, id));
}

/* ============================
   🔹 FUNÇÕES AUXILIARES
   ============================ */

/**
 * Calcula o percentual de conclusão de uma proposta
 * com base nas tarefas concluídas.
 */
export async function calcularStatusProposta(numeroProposta: string) {
  const db = await getDb();
  if (!db) return 0;
  
  const tarefasList = await getTarefasByProposta(numeroProposta);
  if (tarefasList.length === 0) return 0;
  
  const concluidas = tarefasList.filter(t => t.concluida).length;
  const percentual = Math.round((concluidas / tarefasList.length) * 100);
  
  await updateProposta(numeroProposta, { statusPercentual: percentual });
  return percentual;
}

/**
 * Atualiza o status de atenção (NORMAL, ATENCAO, CRITICO)
 * com base nos dias decorridos desde a data da proposta.
 */
export async function atualizarStatusAlerta(numeroProposta: string) {
  const db = await getDb();
  if (!db) return;
  
  const proposta = await getProposta(numeroProposta);
  if (!proposta || !proposta.dataProposta) return;
  
  const dataProposta = new Date(proposta.dataProposta);
  const hoje = new Date();
  const diasDecorridos = Math.floor((hoje.getTime() - dataProposta.getTime()) / (1000 * 60 * 60 * 24));
  
  let atencao = "NORMAL";
  if (diasDecorridos > 120) atencao = "CRITICO";
  else if (diasDecorridos > 60) atencao = "ATENCAO";
  
  await updateProposta(numeroProposta, { diasDecorridos, atencao });
}

/* ============================
   🔹 NOTIFICAÇÕES AUTOMÁTICAS
   ============================ */

/** Cria uma nova notificação configurada pelo usuário */
export async function createNotificacao(data: InsertNotificacao) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  const result = await db.insert(notificacoes).values(data);
  return result;
}

/** Retorna as notificações ativas de um determinado usuário */
export async function getNotificacoesByUser(usuarioId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(notificacoes).where(and(
    eq(notificacoes.usuarioId, usuarioId),
    eq(notificacoes.ativo, true)
  ));
}

/** Atualiza os parâmetros de uma notificação existente */
export async function updateNotificacao(id: number, data: Partial<InsertNotificacao>) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.update(notificacoes).set(data).where(eq(notificacoes.id, id));
}

/** Remove uma notificação */
export async function deleteNotificacao(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Banco indisponível");
  await db.delete(notificacoes).where(eq(notificacoes.id, id));
}

/**
 * Verifica tarefas paradas além do prazo configurado
 * e envia notificações automáticas por e-mail.
 */
export async function checkAndNotifyOverdueTasks() {
  const db = await getDb();
  if (!db) return;

  try {
    const allNotificacoes = await db.select().from(notificacoes).where(eq(notificacoes.ativo, true));

    for (const notif of allNotificacoes) {
      // Busca a tarefa configurada na notificação
      const tarefasData = await db.select().from(tarefas).where(
        and(
          eq(tarefas.numeroProposta, notif.numeroProposta),
          eq(tarefas.nomeTarefa, notif.nomeTarefa),
          eq(tarefas.concluida, false)
        )
      );

      if (tarefasData.length === 0) continue;
      const tarefa = tarefasData[0];
      if (!tarefa.dataUltimaAcao) continue;

      // Calcula quantos dias a tarefa está parada
      const diasParado = Math.floor(
        (new Date().getTime() - new Date(tarefa.dataUltimaAcao).getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diasParado >= notif.diasParado) {
        const lastNotif = notif.ultimaNotificacao ? new Date(notif.ultimaNotificacao).getTime() : 0;
        const daysSinceLastNotif = Math.floor((new Date().getTime() - lastNotif) / (1000 * 60 * 60 * 24));

        // Envia notificação apenas se já passou pelo menos 1 dia desde a última
        if (daysSinceLastNotif >= 1) {
          await notifyOwner({
            title: `Tarefa Parada por ${diasParado} Dias`,
            content: `A tarefa "${notif.nomeTarefa}" da proposta ${notif.numeroProposta} está parada há ${diasParado} dias.\n\nEmail do responsável: ${notif.usuarioEmail}`,
          });

          await db.update(notificacoes)
            .set({ ultimaNotificacao: new Date() })
            .where(eq(notificacoes.id, notif.id));
        }
      }
    }
  } catch (error) {
    console.error("[Notifications] Erro ao verificar tarefas paradas:", error);
  }
}

/* ============================
   🔹 MÉTRICAS E DASHBOARD
   ============================ */

/**
 * Retorna um resumo de métricas gerais:
 * - Propostas por estágio de progresso
 * - Tempo médio por entidade
 * - Taxa de conclusão de tarefas
 */
export async function getMetricas() {
  const db = await getDb();
  if (!db) return null;

  try {
    const allPropostas = await db.select().from(propostas);
    const allTarefas = await db.select().from(tarefas);

    // Agrupa propostas por faixa percentual
    const propostas_0_25 = allPropostas.filter(p => (p.statusPercentual || 0) <= 25).length;
    const propostas_25_50 = allPropostas.filter(p => (p.statusPercentual || 0) > 25 && (p.statusPercentual || 0) <= 50).length;
    const propostas_50_75 = allPropostas.filter(p => (p.statusPercentual || 0) > 50 && (p.statusPercentual || 0) <= 75).length;
    const propostas_75_100 = allPropostas.filter(p => (p.statusPercentual || 0) > 75).length;

    // Calcula o tempo médio de execução por entidade
    const entidades = Array.from(new Set(allPropostas.map(p => p.entidade).filter(Boolean)));
    const tempoMedioPorEntidade = entidades.map(entidade => {
      const propostasEntidade = allPropostas.filter(p => p.entidade === entidade);
      const tempoMedio = propostasEntidade.reduce((acc, p) => acc + (p.diasDecorridos || 0), 0) / propostasEntidade.length;
      return {
        entidade,
        tempoMedio: Math.round(tempoMedio),
        quantidade: propostasEntidade.length,
      };
    });

    // Conta tarefas paradas há mais de 7 dias
    const tarefasParadas = allTarefas.filter(t => {
      if (t.concluida) return false;
      if (!t.dataUltimaAcao) return true;
      const diasParado = Math.floor((new Date().getTime() - new Date(t.dataUltimaAcao).getTime()) / (1000 * 60 * 60 * 24));
      return diasParado > 7;
    }).length;

    // Calcula taxa geral de conclusão
    const tarefasTotal = allTarefas.length;
    const tarefasConcluidas = allTarefas.filter(t => t.concluida).length;
    const taxaConclusao = tarefasTotal > 0 ? Math.round((tarefasConcluidas / tarefasTotal) * 100) : 0;

    return {
      propostas: {
        total: allPropostas.length,
        por_status: {
          "0-25%": propostas_0_25,
          "25-50%": propostas_25_50,
          "50-75%": propostas_50_75,
          "75-100%": propostas_75_100,
        },
      },
      tarefas: {
        total: tarefasTotal,
        concluidas: tarefasConcluidas,
        paradas: tarefasParadas,
        taxaConclusao,
      },
      tempoMedioPorEntidade,
    };
  } catch (error) {
    console.error("[Database] Erro ao calcular métricas:", error);
    return null;
  }
}

/** Busca as últimas atividades registradas no log */
export async function getAtividadesRecentes(limite: number = 10) {
  const db = await getDb();
  if (!db) return [];

  try {
    const result = await db
      .select()
      .from(logs)
      .orderBy((t) => t.createdAt)
      .limit(limite);
    return result.reverse(); // Retorna em ordem decrescente (mais recentes primeiro)
  } catch (error) {
    console.error("[Database] Erro ao buscar atividades recentes:", error);
    return [];
  }
}
