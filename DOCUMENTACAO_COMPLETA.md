# Sistema de Gerenciamento de Propostas e Tarefas - Documentação Completa

## 1. Visão Geral

O **Sistema de Gerenciamento de Propostas e Tarefas** é uma aplicação web full-stack desenvolvida em React 19, Express 4, tRPC 11 e MySQL/TiDB. O sistema permite gerenciar propostas, tarefas associadas, controlar acesso de usuários, configurar alertas automáticos e gerar relatórios detalhados.

**Principais Características:**
- Dashboard intuitivo com visualização de propostas e tarefas
- Gerenciamento completo de CRUD (Create, Read, Update, Delete)
- Sistema de alertas automáticos por email para tarefas paradas
- Controle de acesso baseado em roles (Admin/Operador)
- Configuração de prazos entre tarefas (apenas Admin)
- Geração de relatórios em CSV, Excel e PDF
- Histórico de atividades com logs detalhados

## 2. Arquitetura do Sistema

### Stack Tecnológico

| Componente | Tecnologia |
|-----------|-----------|
| Frontend | React 19 + Vite |
| Backend | Express 4 + Node.js |
| RPC | tRPC 11 |
| Banco de Dados | MySQL/TiDB |
| ORM | Drizzle ORM |
| Autenticação | Manus OAuth |
| Estilos | Tailwind CSS 4 |

### Estrutura de Pastas

```
task_manager_proposals/
├── client/                      # Frontend React
│   ├── src/pages/              # Páginas principais
│   │   ├── Home.tsx            # Dashboard
│   │   ├── AccessControl.tsx   # Controle de acesso
│   │   ├── TaskConfig.tsx      # Config de tarefas
│   │   ├── NotificationSettings.tsx # Notificações
│   │   └── Reports.tsx         # Relatórios
│   └── src/components/         # Componentes reutilizáveis
├── server/                      # Backend Express
│   ├── db.ts                   # Helpers de banco de dados
│   ├── routers.ts              # Procedimentos tRPC
│   └── _core/                  # Infraestrutura
├── drizzle/                     # Schema e migrations
│   └── schema.ts               # Definição de tabelas
└── scripts/                     # Scripts Python
    ├── import_parquet.py       # Importar dados
    └── generate_reports.py     # Gerar relatórios
```

## 3. Banco de Dados

### Tabelas Principais

**users** - Usuários do sistema
- id, openId, name, email, role (admin/user), createdAt, updatedAt

**propostas** - Propostas/Editais
- id, numeroProposta, entidade, dataGravacao, status, ultimaAtualizacao

**tarefas** - Tarefas associadas a propostas
- id, numeroProposta, nomeTarefa, concluida, dataUltimaAcao, dataCriacao

**prazos** - Prazos entre tarefas (Admin only)
- id, numeroProposta, tarefa1, tarefa2, diasPrazo

**notificacoes** - Configurações de alertas
- id, usuarioId, usuarioEmail, numeroProposta, nomeTarefa, diasParado, ativo

**logs** - Histórico de atividades
- id, usuarioId, usuarioNome, numeroProposta, nomeTarefa, acao, dataCriacao

## 4. Funcionalidades Principais

### 4.1 Dashboard (Home.tsx)

**Funcionalidades:**
- Tabela com todas as propostas
- Filtro por entidade
- Visualização de status (percentual)
- Checkboxes para marcar tarefas como concluídas
- Indicador visual de alertas (tarefas paradas > 7 dias)

### 4.2 Controle de Acesso (AccessControl.tsx)

**Visível para:** Apenas Administradores

**Funcionalidades:**
- Listar todos os usuários
- Editar nome e email
- Alterar role (admin/user)
- Adicionar novos operadores

### 4.3 Configuração de Tarefas (TaskConfig.tsx)

**Visível para:** Apenas Administradores

**Funcionalidades:**
- Definir prazos entre tarefas (em dias)
- Especificar sequência de tarefas
- Editar/remover prazos

### 4.4 Notificações (NotificationSettings.tsx)

**Visível para:** Todos os usuários

**Funcionalidades:**
- Criar alertas para tarefas específicas
- Definir número de dias para gerar alerta
- Visualizar notificações configuradas
- Remover notificações

### 4.5 Relatórios (Reports.tsx)

**Tipos de Relatórios:**
1. Relatório Geral - Todas as propostas e tarefas
2. Relatório por Entidade - Agrupado por departamento
3. Relatório de Tempo - Análise de tempo e atraso
4. Relatório de Logs - Histórico de atividades

**Formatos:** CSV, Excel

**Filtros:** Data início, data fim, entidade

## 5. Sistema de Alertas

### Lógica de Verificação

O sistema verifica automaticamente se uma tarefa está parada por mais de X dias:

```
diasParado = (dataAtual - dataUltimaAcao) em dias

Se diasParado >= diasConfiguracao:
  - Enviar email para o usuário
  - Registrar no log
  - Máximo 1 email por dia por tarefa
```

### Envio de Emails

**Serviço:** Manus Built-in Notification API

**Conteúdo:**
- Título: "Alerta: Tarefa Parada"
- Corpo: Número da proposta, nome da tarefa, dias parados
- Link: Direto para a tarefa no dashboard

## 6. Controle de Acesso

### Roles e Permissões

| Ação | User | Admin |
|------|------|-------|
| Visualizar dashboard | ✓ | ✓ |
| Marcar tarefa como concluída | ✓ | ✓ |
| Criar/editar propostas | ✗ | ✓ |
| Gerenciar usuários | ✗ | ✓ |
| Configurar prazos | ✗ | ✓ |
| Gerar relatórios | ✓ | ✓ |
| Configurar notificações | ✓ | ✓ |

### Autenticação

- Sistema utiliza **Manus OAuth**
- Login automático via portal Manus
- Sessão mantida em cookie seguro
- Logout disponível no dashboard

## 7. Guia de Uso

### Para Operadores

**1. Acessar o Dashboard**
- Faça login com suas credenciais Manus
- Você será redirecionado automaticamente

**2. Visualizar Propostas**
- Veja a tabela com todas as propostas
- Use filtros para encontrar propostas específicas
- Observe o status (percentual de conclusão)

**3. Atualizar Tarefas**
- Clique no checkbox para marcar tarefa como concluída
- A data de última ação será atualizada automaticamente
- O status da proposta será recalculado

**4. Configurar Notificações**
- Clique em "Notificações" no menu superior
- Selecione uma proposta
- Selecione uma tarefa
- Digite o número de dias para alerta
- Clique em "Criar Notificação"

**5. Gerar Relatórios**
- Clique em "Relatórios" no menu superior
- Selecione filtros (data, entidade)
- Escolha o tipo de relatório
- Clique em "CSV" ou "Excel" para baixar

### Para Administradores

**Gerenciar Usuários:**
1. Clique em "Controle de Acesso"
2. Veja lista de todos os usuários
3. Edite nome/email conforme necessário
4. Altere role (admin/user) se necessário

**Configurar Prazos:**
1. Clique em "Config. Tarefas"
2. Selecione proposta
3. Defina prazo entre tarefas (ex: 5 dias)
4. Salve a configuração

## 8. Scripts Python

### import_parquet.py

Importa dados de arquivo Parquet para o banco de dados

```bash
python3 scripts/import_parquet.py --file dados.parquet
```

### generate_reports.py

Gera relatórios em CSV, Excel e PDF

```bash
python3 scripts/generate_reports.py --tipo geral --formato csv
```

**Tipos:** geral, entidade, tempo, logs
**Formatos:** csv, excel, pdf

## 9. Troubleshooting

### Notificações não estão sendo enviadas

1. Verifique se a notificação está ativa
2. Verifique se o email do usuário está correto
3. Verifique se a tarefa realmente está parada > X dias
4. Verifique logs para erros

### Relatório não está sendo gerado

1. Verifique se há dados no período selecionado
2. Verifique se a entidade existe
3. Tente sem filtros (todos os dados)
4. Verifique permissões de acesso

### Não consigo marcar tarefa como concluída

1. Verifique se você está autenticado
2. Verifique se tem permissão (role = user ou admin)
3. Recarregue a página
4. Verifique console do navegador para erros

## 10. Desenvolvimento

### Configurar Ambiente Local

**Pré-requisitos:**
- Node.js 22+
- pnpm 9+
- MySQL 8+ ou TiDB

**Instalação:**
```bash
# Instalar dependências
pnpm install

# Executar migrations
pnpm db:push

# Iniciar servidor de desenvolvimento
pnpm dev
```

### Adicionar Nova Funcionalidade

**Passo 1:** Atualizar schema em `drizzle/schema.ts`

**Passo 2:** Executar migration
```bash
pnpm db:push
```

**Passo 3:** Criar helper em `server/db.ts`

**Passo 4:** Criar procedure em `server/routers.ts`

**Passo 5:** Usar no frontend com `trpc.*.useQuery/useMutation`

## 11. Performance e Segurança

### Otimizações

- Lazy Loading de componentes
- Query Caching automático via tRPC
- Pagination para grandes volumes
- Índices em campos frequentemente consultados

### Segurança

- Autenticação: Manus OAuth obrigatória
- Autorização: Role-based access control (RBAC)
- Validação: Zod schema validation
- SQL Injection: Drizzle ORM previne
- CORS: Configurado para origem autorizada
- HTTPS: Certificado SSL em produção

---

**Versão:** 1.0.0  
**Última Atualização:** Novembro 2025  
**Autor:** Otavio Augusto 
