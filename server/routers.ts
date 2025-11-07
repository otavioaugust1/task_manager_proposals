// Constante com o nome do cookie de sessão compartilhado entre backend e frontend
import { COOKIE_NAME } from "@shared/const";

// Função que retorna as opções de configuração do cookie de sessão
import { getSessionCookieOptions } from "./_core/cookies";

// Router interno que gerencia rotas do sistema (healthcheck, status, etc.)
import { systemRouter } from "./_core/systemRouter";

// Procedimentos TRPC — public (sem login), protected (requer login), e criação de routers
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";

import { z } from "zod"; // Biblioteca usada para validação de schemas e inputs.

// Importa funções de banco para execução das operações (CRUD + cálculos + métricas)
import {
  getAllPropostas,
  getProposta,
  createProposta,
  updateProposta,
  getTarefasByProposta,
  createTarefa,
  updateTarefa,
  deleteTarefa,
  createLog,
  getLogsByProposta,
  getPrazosByProposta,
  createPrazo,
  updatePrazo,
  deletePrazo,
  calcularStatusProposta,
  atualizarStatusAlerta,
  getUserById,
  getAllUsers,
  updateUserRole,
  createNotificacao,
  getNotificacoesByUser,
  updateNotificacao,
  deleteNotificacao,
  checkAndNotifyOverdueTasks,
  getMetricas,
  getAtividadesRecentes,
} from "./db";

import { TRPCError } from "@trpc/server"; // Serve para lançar erros padronizados do TRPC.

/**
 * =======================================================
 * ✅ ROTEADOR PRINCIPAL DA API (TRPC)
 * =======================================================
 * Este arquivo define TODAS as rotas (endpoints) do backend.
 * Cada módulo é organizado em sub-routers:
 *   - auth: autenticação e sessão
 *   - propostas: CRUD de propostas
 *   - tarefas: CRUD de tarefas
 *   - logs: histórico de atividades
 *   - prazos: regras de tempo entre tarefas
 *   - usuarios: administração de usuários
 *   - notificacoes: alertas automáticos
 *   - dashboard: métricas e indicadores
 */
export const appRouter = router({

  // Router de rotas internas do sistema (ping, status etc.)
  system: systemRouter,

  /**
   * ==========================
   * ✅ AUTENTICAÇÃO & SESSÃO
   * ==========================
   */
  auth: router({
    // Retorna o usuário atualmente logado
    me: publicProcedure.query(opts => opts.ctx.user),

    // Remove o cookie e encerra a sessão
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  /**
   * ==========================
   * ✅ PROPOSTAS
   * ==========================
   */
  propostas: router({
    // Listar todas as propostas
    list: protectedProcedure.query(async () => {
      return await getAllPropostas();
    }),

    // Buscar uma proposta pelo número
    get: protectedProcedure
      .input(z.object({ numeroProposta: z.string() }))
      .query(async ({ input }) => getProposta(input.numeroProposta)),

    // Criar proposta (apenas admin)
    create: protectedProcedure
      .input(z.object({
        numeroProposta: z.string(),
        dataProposta: z.string().optional(),
        entidade: z.string().optional(),
        cnes: z.string().optional(),
        cnpj: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Apenas administradores podem criar propostas" });

        await createProposta(input);
        return { success: true };
      }),

    // Atualizar proposta (apenas admin)
    update: protectedProcedure
      .input(z.object({
        numeroProposta: z.string(),
        dataProposta: z.string().optional(),
        entidade: z.string().optional(),
        cnes: z.string().optional(),
        cnpj: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Apenas administradores podem atualizar propostas" });

        const { numeroProposta, ...data } = input;

        await updateProposta(numeroProposta, data);
        await atualizarStatusAlerta(numeroProposta);

        return { success: true };
      }),
  }),

  /**
   * ==========================
   * ✅ TAREFAS
   * ==========================
   */
  tarefas: router({
    // Buscar tarefas por proposta
    getByProposta: protectedProcedure
      .input(z.object({ numeroProposta: z.string() }))
      .query(async ({ input }) => getTarefasByProposta(input.numeroProposta)),

    // Criar nova tarefa (apenas admin)
    create: protectedProcedure
      .input(z.object({
        numeroProposta: z.string(),
        nomeTarefa: z.string(),
      }))
      .mutation(async ({ input, ctx }) => {

        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Apenas administradores podem criar tarefas" });

        await createTarefa(input);

        // Grava log da ação
        await createLog({
          usuarioId: ctx.user.id,
          usuarioNome: ctx.user.name || "Sem Nome",
          numeroProposta: input.numeroProposta,
          nomeTarefa: input.nomeTarefa,
          acao: "INCLUIU",
        });

        return { success: true };
      }),

    // Alternar tarefa concluída / não concluída
    toggle: protectedProcedure
      .input(z.object({
        id: z.number(),
        numeroProposta: z.string(),
        nomeTarefa: z.string(),
        concluida: z.boolean(),
      }))
      .mutation(async ({ input, ctx }) => {

        await updateTarefa(input.id, {
          concluida: input.concluida,
          dataUltimaAcao: new Date(),
        });

        await createLog({
          usuarioId: ctx.user.id,
          usuarioNome: ctx.user.name || "Sem Nome",
          numeroProposta: input.numeroProposta,
          nomeTarefa: input.nomeTarefa,
          acao: input.concluida ? "MARCOU" : "DESMARCOU",
        });

        await calcularStatusProposta(input.numeroProposta);
        await atualizarStatusAlerta(input.numeroProposta);

        return { success: true };
      }),

    // Deletar tarefa (apenas admin)
    delete: protectedProcedure
      .input(z.object({ id: z.number(), numeroProposta: z.string() }))
      .mutation(async ({ input, ctx }) => {

        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Apenas administradores podem remover tarefas" });

        await deleteTarefa(input.id);

        await createLog({
          usuarioId: ctx.user.id,
          usuarioNome: ctx.user.name || "Sem Nome",
          numeroProposta: input.numeroProposta,
          nomeTarefa: "Unknown",
          acao: "REMOVEU",
        });

        await calcularStatusProposta(input.numeroProposta);

        return { success: true };
      }),
  }),

  /**
   * ==========================
   * ✅ LOGS DE ATIVIDADE
   * ==========================
   */
  logs: router({
    // Listar logs de uma proposta
    getByProposta: protectedProcedure
      .input(z.object({ numeroProposta: z.string() }))
      .query(async ({ input }) => getLogsByProposta(input.numeroProposta)),
  }),

  /**
   * ==========================
   * ✅ PRAZOS ENTRE TAREFAS
   * ==========================
   */
  prazos: router({
    getByProposta: protectedProcedure
      .input(z.object({ numeroProposta: z.string() }))
      .query(async ({ input }) => getPrazosByProposta(input.numeroProposta)),

    create: protectedProcedure
      .input(z.object({
        numeroProposta: z.string(),
        tarefaOrigem: z.string(),
        tarefaDestino: z.string(),
        diasPrazo: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Somente administradores podem criar prazos" });

        await createPrazo(input);
        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        diasPrazo: z.number(),
      }))
      .mutation(async ({ input, ctx }) => {

        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Somente administradores podem alterar prazos" });

        const { id, ...data } = input;
        await updatePrazo(id, data);

        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Somente administradores podem excluir prazos" });

        await deletePrazo(input.id);
        return { success: true };
      }),
  }),

  /**
   * ==========================
   * ✅ USUÁRIOS (ADMIN)
   * ==========================
   */
  usuarios: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin")
        throw new TRPCError({ code: "FORBIDDEN", message: "Somente administradores podem ver usuários" });

      return await getAllUsers();
    }),

    updateRole: protectedProcedure
      .input(z.object({
        userId: z.number(),
        role: z.enum(["admin", "user"]),
      }))
      .mutation(async ({ input, ctx }) => {

        if (ctx.user.role !== "admin")
          throw new TRPCError({ code: "FORBIDDEN", message: "Somente administradores podem alterar papéis" });

        await updateUserRole(input.userId, input.role);

        await createLog({
          usuarioId: ctx.user.id,
          usuarioNome: ctx.user.name || "Sem Nome",
          numeroProposta: "SISTEMA",
          nomeTarefa: "Gerenciamento de Usuários",
          acao: "ALTEROU_ROLE",
        });

        return { success: true };
      }),
  }),

  /**
   * ==========================
   * ✅ NOTIFICAÇÕES
   * ==========================
   */
  notificacoes: router({

    // Notificações configuradas pelo usuário
    getByUser: protectedProcedure.query(async ({ ctx }) => {
      return await getNotificacoesByUser(ctx.user.id);
    }),

    // Criar nova regra de notificação
    create: protectedProcedure
      .input(z.object({
        numeroProposta: z.string(),
        nomeTarefa: z.string(),
        diasParado: z.number().min(1),
      }))
      .mutation(async ({ input, ctx }) => {

        await createNotificacao({
          usuarioId: ctx.user.id,
          usuarioEmail: ctx.user.email || "",
          numeroProposta: input.numeroProposta,
          nomeTarefa: input.nomeTarefa,
          diasParado: input.diasParado,
        });

        return { success: true };
      }),

    // Atualização de regra de notificação
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        diasParado: z.number().min(1).optional(),
        ativo: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {

        await updateNotificacao(input.id, {
          diasParado: input.diasParado,
          ativo: input.ativo,
        });

        return { success: true };
      }),

    // Exclusão
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteNotificacao(input.id);
        return { success: true };
      }),

    // Execução manual do verificador de tarefas atrasadas
    checkOverdue: protectedProcedure.mutation(async () => {
      await checkAndNotifyOverdueTasks();
      return { success: true };
    }),
  }),

  /**
   * ==========================
   * ✅ DASHBOARD (MÉTRICAS)
   * ==========================
   */
  dashboard: router({
    getMetricas: protectedProcedure.query(async () => {
      return await getMetricas();
    }),
    getAtividadesRecentes: protectedProcedure.query(async () => {
      return await getAtividadesRecentes(10);
    }),
  }),
});

// Tipo do roteador para uso no frontend
export type AppRouter = typeof appRouter;

/**
 * -------------------------------------------------------
 * ✅ Função auxiliar para verificar tarefas atrasadas
 * -------------------------------------------------------
 * Retorna uma lista de tarefas que estão paradas há mais de 7 dias.
 */
export async function checkTasksOverdue(numeroProposta: string) {
  const tarefas = await getTarefasByProposta(numeroProposta);
  const prazos = await getPrazosByProposta(numeroProposta);

  const overdue = [];

  for (const tarefa of tarefas) {
    if (!tarefa.concluida && tarefa.dataUltimaAcao) {
      const diasParado = Math.floor(
        (Date.now() - new Date(tarefa.dataUltimaAcao).getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diasParado > 7) {
        overdue.push({ tarefa: tarefa.nomeTarefa, diasParado });
      }
    }
  }

  return overdue;
}
