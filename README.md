<div align="center">

# 🧠 **Task Manager Proposals**
### 💼 Sistema Inteligente de Controle de Acesso, Tarefas e Relatórios Gerenciais

> 🚀 Plataforma modular desenvolvida em **Python** e **TypeScript**, integrando controle de acessos, geração de **relatórios e mapas gerenciais** com dados geoespaciais e indicadores estratégicos.  
> 💡 Projetada para **gestão eficiente de propostas, tarefas e usuários**, com foco em **monitoramento automatizado**, **alertas inteligentes** e **painéis analíticos** interativos. 

![React](https://img.shields.io/badge/Frontend-React_19-blue)
![Node.js](https://img.shields.io/badge/Backend-Express_4-green)
![Database](https://img.shields.io/badge/DB-MySQL/TiDB-orange)
---

📦 **Stack Principal:** React 19 • Express 4 • tRPC 11 • MySQL/TiDB • Drizzle ORM  
🛡️ **Autenticação:** Manus OAuth • RBAC (Admin/User)  
📊 **Recursos-Chave:** Dashboards, Logs, Alertas Automáticos, Relatórios CSV/Excel/PDF  

---

### 👨‍💻 **Desenvolvido por: Otávio Augusto**

Se você deseja colaborar ou tem alguma dúvida sobre o projeto, entre em contato:

📧 **E-mail:** [otavioaugust@saude.gov.br](mailto:otavioaugust@saude.gov.br) / [otavio.santos@saude.gov.br](mailto:otavio.santos@saude.gov.br)  
🌐 **Portfólio:** [https://otavioaugust1.github.io/Meu_portfolio/](https://otavioaugust1.github.io/Meu_portfolio/)  
🐙 **GitHub:** [https://github.com/otavioaugust1](https://github.com/otavioaugust1)

</div>


---

## 📘 Índice

1. [Visão Geral](#1-visão-geral)  
2. [Arquitetura do Sistema](#2-arquitetura-do-sistema)  
3. [Banco de Dados](#3-banco-de-dados)  
4. [Funcionalidades Principais](#4-funcionalidades-principais)  
5. [Sistema de Alertas](#5-sistema-de-alertas)  
6. [Controle de Acesso](#6-controle-de-acesso)  
7. [Guia de Uso](#7-guia-de-uso)  
8. [Scripts Python](#8-scripts-python)  
9. [Troubleshooting](#9-troubleshooting)  
10. [Desenvolvimento](#10-desenvolvimento)  
11. [Performance e Segurança](#11-performance-e-segurança)  

---

## 1️⃣ Visão Geral

O **Sistema de Gerenciamento de Propostas e Tarefas** é uma aplicação web **full-stack** desenvolvida em **React 19**, **Express 4**, **tRPC 11** e **MySQL/TiDB**.  
O sistema permite gerenciar **propostas, tarefas associadas, controle de acesso de usuários, alertas automáticos e relatórios gerenciais** com alto nível de rastreabilidade e desempenho.

### 🔹 Principais Características

- 🧭 Dashboard intuitivo com visualização completa de propostas e tarefas  
- ✏️ CRUD completo (Create, Read, Update, Delete)  
- 📩 Sistema de **alertas automáticos por e-mail**  
- 🔐 Controle de acesso baseado em **roles (Admin/User)**  
- ⚙️ Configuração de prazos e sequência de tarefas  
- 📈 Geração de relatórios (CSV, Excel, PDF)  
- 🕓 Logs detalhados de todas as atividades  

---

## 2️⃣ Arquitetura do Sistema

### 🧩 Stack Tecnológico

| Componente | Tecnologia |
|-------------|-------------|
| **Frontend** | React 19 + Vite |
| **Backend** | Express 4 + Node.js |
| **RPC** | tRPC 11 |
| **Banco de Dados** | MySQL / TiDB |
| **ORM** | Drizzle ORM |
| **Autenticação** | Manus OAuth |
| **Estilos** | Tailwind CSS 4 |

---

### 📁 Estrutura de Pastas

```

task_manager_proposals/
├── client/
│   ├── src/pages/
│   │   ├── Home.tsx
│   │   ├── AccessControl.tsx
│   │   ├── TaskConfig.tsx
│   │   ├── NotificationSettings.tsx
│   │   └── Reports.tsx
│   └── src/components/
├── server/
│   ├── db.ts
│   ├── routers.ts
│   └── _core/
├── drizzle/
│   └── schema.ts
└── scripts/
├── import_parquet.py
└── generate_reports.py

````

---

## 3️⃣ Banco de Dados

### 🔸 Tabelas Principais

| Tabela | Descrição |
|--------|------------|
| **users** | Usuários do sistema |
| **propostas** | Propostas/Editais |
| **tarefas** | Tarefas associadas |
| **prazos** | Prazos entre tarefas |
| **notificacoes** | Configuração de alertas |
| **logs** | Histórico de atividades |

---

## 4️⃣ Funcionalidades Principais

### 📊 Dashboard (`Home.tsx`)
- Visualização geral das propostas  
- Filtro por entidade  
- Percentual de conclusão por proposta  
- Indicador de tarefas paradas (> 7 dias)  

### 👥 Controle de Acesso (`AccessControl.tsx`)
- Apenas administradores  
- Gerenciar usuários e roles  
- Adicionar e editar operadores  

### ⚙️ Configuração de Tarefas (`TaskConfig.tsx`)
- Definir prazos entre tarefas  
- Sequência e dependências  
- Edição e exclusão de prazos  

### 🔔 Notificações (`NotificationSettings.tsx`)
- Criação de alertas personalizados  
- Definição de dias para alerta  
- Histórico de notificações  

### 📑 Relatórios (`Reports.tsx`)
- Relatório geral, por entidade, tempo ou logs  
- Exportação em CSV, Excel ou PDF  
- Filtros por data e entidade  

---

## 5️⃣ Sistema de Alertas

### 🔹 Lógica

```python
diasParado = (dataAtual - dataUltimaAcao)

if diasParado >= diasConfiguracao:
    enviar_email(usuario)
    registrar_log()
````

* Um e-mail diário por tarefa parada
* Logs automáticos de envio

### 📬 Envio de Emails

| Item        | Descrição                       |
| ----------- | ------------------------------- |
| **Serviço** | Manus Built-in Notification API |
| **Título**  | "Alerta: Tarefa Parada"         |
| **Corpo**   | Proposta, tarefa e dias parados |
| **Link**    | Acesso direto à tarefa          |

---

## 6️⃣ Controle de Acesso

### 🧾 Permissões por Role

| Ação                   | User | Admin |
| ---------------------- | ---- | ----- |
| Visualizar dashboard   | ✅    | ✅     |
| Marcar tarefa          | ✅    | ✅     |
| Criar/editar propostas | ❌    | ✅     |
| Gerenciar usuários     | ❌    | ✅     |
| Configurar prazos      | ❌    | ✅     |
| Gerar relatórios       | ✅    | ✅     |
| Configurar alertas     | ✅    | ✅     |

---

## 7️⃣ Guia de Uso

### 👤 Para Operadores

1. Faça login via **Manus OAuth**
2. Visualize o **Dashboard**
3. Atualize tarefas conforme execução
4. Configure **alertas personalizados**
5. Gere **relatórios gerenciais**

### 👨‍💼 Para Administradores

1. Gerencie usuários e permissões
2. Configure prazos entre tarefas
3. Acompanhe logs e relatórios completos

---

## 8️⃣ Scripts Python

### 📥 `import_parquet.py`

Importa dados `.parquet` para o banco de dados:

```bash
python3 scripts/import_parquet.py --file dados.parquet
```

### 📊 `generate_reports.py`

Gera relatórios em diferentes formatos:

```bash
python3 scripts/generate_reports.py --tipo geral --formato csv
```

**Tipos:** geral, entidade, tempo, logs
**Formatos:** csv, excel, pdf

---

## 9️⃣ Troubleshooting

### ⚠️ Notificações não são enviadas

* Verifique se estão ativas
* E-mails corretos?
* Tarefa realmente parada?
* Consulte logs

### 📉 Relatórios não geram

* Verifique filtros e período
* Dados disponíveis?
* Permissões adequadas?

### 🧱 Erro ao concluir tarefa

* Está autenticado?
* Permissão correta?
* Recarregue o dashboard

---

## 🔟 Desenvolvimento

### ⚙️ Pré-requisitos

* Node.js 22+
* pnpm 9+
* MySQL 8+ ou TiDB

### 🚧 Instalação

```bash
pnpm install
pnpm db:push
pnpm dev
```

### 🧩 Nova Funcionalidade

1. Atualize `drizzle/schema.ts`
2. Execute `pnpm db:push`
3. Crie helper (`server/db.ts`)
4. Crie procedure (`server/routers.ts`)
5. Conecte via `trpc.useQuery`

---

## 🛡️ Performance e Segurança

### ⚡ Otimizações

* Lazy Loading
* Cache via tRPC
* Paginação
* Índices otimizados

### 🔐 Segurança

* Autenticação Manus OAuth
* RBAC (Role-based Access Control)
* Validação Zod
* SQL Injection prevenido (Drizzle ORM)
* CORS configurado
* HTTPS obrigatório

---

**📦 Versão:** 1.0.0
**🗓️ Última Atualização:** Novembro 2025
**👨‍💻 Autor:** Otávio Augusto

---

