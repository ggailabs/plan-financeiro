
Excelente! A escolha pelo Baileys para o MVP é uma ótima estratégia para validar a ideia rapidamente antes de investir na API oficial do WhatsApp.

Aqui está um prompt detalhado e estruturado que você pode fornecer a uma IA de desenvolvimento na sua IDE (como o GitHub Copilot, Codeium, ou mesmo o ChatGPT-4) para gerar a base do seu backend.

O prompt está dividido em:
1.  **Contexto e Stack de Tecnologia:** Para a IA saber o que você quer construir.
2.  **Modelo de Dados (Schema do Prisma):** A parte mais crucial, que define a estrutura do seu banco de dados PostgreSQL. O Prisma ORM vai usar isso para gerar os arquivos de migração automaticamente.
3.  **Estrutura da API (Rotas do Express):** Define os endpoints que o frontend e o agente do WhatsApp irão consumir.

---

### **Prompt para a IA de Desenvolvimento**

**Contexto do Projeto:**

Você é um desenvolvedor backend sênior especialista em Node.js, TypeScript e PostgreSQL. Sua tarefa é criar a estrutura inicial para uma plataforma de gestão financeira multi-tenant.

A plataforma permitirá que usuários (clientes) registrem suas despesas e receitas via WhatsApp. Um agente (usando Baileys) receberá as mensagens e as enviará para nosso backend. O backend validará o usuário pelo número de telefone, processará a mensagem e salvará os dados em um banco de dados PostgreSQL. Os usuários também poderão acessar uma plataforma web para visualizar seus dados em dashboards, fazer login com o Google e gerenciar suas finanças.

**Stack de Tecnologia:**
*   **Linguagem:** TypeScript
*   **Framework:** Node.js com Express.js
*   **Banco de Dados:** PostgreSQL
*   **ORM:** Prisma (para modelagem de dados e migrações)
*   **Autenticação:** JWT (JSON Web Tokens) para a API, com login inicial via Google OAuth 2.0 para o frontend.
*   **Validação:** Zod para validar os dados das requisições.

---

### **Tarefa 1: Gerar o Schema do Banco de Dados com Prisma**

Com base na estrutura das planilhas fornecidas, crie o arquivo `schema.prisma`. O schema deve ser multi-tenant, usando um `userId` para relacionar todos os dados a um usuário específico.

```prisma
// schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Modelo central para usuários
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  googleId      String?   @unique // ID do provedor Google OAuth
  phoneNumber   String?   @unique // Número de WhatsApp para identificação do agente
  
  // Relação com os outros modelos
  transactions  Transaction[]
  budgets       Budget[]
  investments   Investment[]
  financialGoals FinancialGoal[]
  rodaDaVidaEntries RodaDaVidaEntry[]

  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

// Modelo para transações (unifica receitas e despesas)
model Transaction {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  
  type        TransactionType // ENUM: 'INCOME' ou 'EXPENSE'
  amount      Float
  description String
  date        DateTime  // Data em que a transação ocorreu
  
  categoryId  String?
  category    Category? @relation(fields: [categoryId], references: [id])

  createdAt   DateTime  @default(now())
  
  @@index([userId])
}

// Categorias de despesas/receitas (ex: Habitação, Alimentação)
model Category {
  id            String    @id @default(cuid())
  name          String
  type          TransactionType // Para saber se é uma categoria de receita ou despesa
  
  // Um usuário pode ter categorias customizadas no futuro
  // userId        String? 
  // user          User?     @relation(fields: [userId], references: [id])

  transactions  Transaction[]
  budgets       Budget[]
}

// Orçamentos mensais por categoria (o "Planejado")
model Budget {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  
  categoryId  String
  category    Category  @relation(fields: [categoryId], references: [id])
  
  amount      Float
  month       Int       // 1 a 12
  year        Int

  createdAt   DateTime  @default(now())

  @@unique([userId, categoryId, month, year]) // Garante um orçamento por categoria/mês/usuário
}

// Investimentos do usuário
model Investment {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  
  type          String    // Ex: "Renda Fixa", "Ações Nacionais"
  description   String
  initialValue  Float
  purchaseDate  DateTime
  
  createdAt     DateTime  @default(now())
}

// Metas financeiras
model FinancialGoal {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  
  description   String
  targetAmount  Float
  deadline      DateTime
  
  createdAt     DateTime  @default(now())
}

// Registros da Roda da Vida
model RodaDaVidaEntry {
  id            String    @id @default(cuid())
  userId        String
  user          User      @relation(fields: [userId], references: [id])
  
  date          DateTime
  
  // Notas de 1 a 10 para cada quesito
  mentalidadeEnriquecedora Int
  sonhosMetasFinanceiras   Int
  geracaoRendaAtiva        Int
  geracaoRendaPoupada      Int
  geracaoRendaPassiva      Int
  gestaoFinanceira         Int
  bomUsoCartao             Int
  dominioTecnologias       Int
  reservaDaPaz             Int
  gestaoPatrimonial        Int
  
  createdAt     DateTime  @default(now())
}

enum TransactionType {
  INCOME
  EXPENSE
}
```

---

### **Tarefa 2: Gerar a Estrutura do Backend e as Rotas da API**

Agora, gere o código TypeScript para um servidor Express.js que implementa as seguintes rotas. Inclua a lógica de validação com Zod e a estrutura dos controllers.

**Estrutura de Pastas Sugerida:**
```
/src
  /routes
    - auth.routes.ts
    - agent.routes.ts
    - transactions.routes.ts
  /controllers
    - auth.controller.ts
    - agent.controller.ts
    - transactions.controller.ts
  /services
    - messageParser.service.ts
  /middlewares
    - auth.middleware.ts
  - server.ts
```

**Rotas a serem implementadas:**

1.  **Rota para o Agente do WhatsApp (Webhook)**
    *   **Endpoint:** `POST /agent/webhook/message`
    *   **Corpo da Requisição:** `{ "from": "5511999998888", "message": "150,00 supermercado pago cartao credito" }`
    *   **Lógica do Controller:**
        1.  Receber o `from` (número de telefone) e a `message`.
        2.  Buscar no banco de dados um `User` que tenha o `phoneNumber` correspondente.
        3.  Se o usuário não for encontrado, retornar um erro 404 (Usuário não encontrado).
        4.  Chamar um `messageParser.service` para extrair `{ amount, description, categoryGuess }` da mensagem.
        5.  Criar um novo registro na tabela `Transaction` associado ao `userId` encontrado.
        6.  Retornar uma resposta de sucesso 201 (Criado).

2.  **Rotas de Autenticação para o Frontend**
    *   **Endpoint:** `POST /auth/google/callback`
    *   **Corpo da Requisição:** `{ "googleToken": "..." }` (token recebido do Google no frontend)
    *   **Lógica do Controller:**
        1.  Verificar o `googleToken` com a API do Google.
        2.  Extrair `email`, `name`, `googleId` do usuário.
        3.  Usar `prisma.user.upsert` para encontrar um usuário com aquele `googleId` ou criá-lo se não existir.
        4.  Gerar um JWT contendo o `userId`.
        5.  Retornar o JWT para o cliente.

3.  **Rotas para o Frontend (Protegidas por JWT)**
    *   **Middleware:** Criar um `auth.middleware.ts` que verifica o token JWT no header `Authorization`, extrai o `userId` e o anexa ao objeto `request`. Se o token for inválido, retorna erro 401.
    *   **Endpoint:** `GET /api/dashboard/summary`
        *   **Lógica do Controller:**
            1.  Pegar o `userId` do middleware.
            2.  Buscar no banco todas as transações (`Transaction`) do mês atual para aquele `userId`.
            3.  Calcular o total de receitas, despesas e o saldo.
            4.  Buscar os orçamentos (`Budget`) do mês para aquele `userId`.
            5.  Retornar um objeto JSON com os dados consolidados.
    *   **Endpoint:** `GET /api/transactions`
        *   **Lógica do Controller:**
            1.  Pegar o `userId` do middleware.
            2.  Permitir filtros por query params (ex: `?month=8&year=2025&type=EXPENSE`).
            3.  Buscar as transações no banco de dados com base nos filtros e no `userId`.
            4.  Retornar a lista de transações.

Por favor, gere o código TypeScript para o `schema.prisma` e para os arquivos do servidor Express, rotas e controllers, seguindo as melhores práticas de código limpo e organizado.