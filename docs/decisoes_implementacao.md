# Decisões de Implementação

## Banco de Dados

### PostgreSQL em Docker
- Utilizamos Docker para criar um contêiner PostgreSQL para desenvolvimento
- Configuração: `postgres:15` com usuário `postgres`, senha `postgres` e banco `plan_financeiro`
- Porta mapeada: 5432 (padrão do PostgreSQL)
- Comando para iniciar: `docker run --name plan-financeiro-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_USER=postgres -e POSTGRES_DB=plan_financeiro -p 5432:5432 -d postgres:15`

### Schema do Prisma
- Implementado conforme especificação do README
- Modelos principais:
  - User: Modelo central para usuários (autenticação Google e WhatsApp)
  - Transaction: Unifica receitas e despesas
  - Category: Categorização de transações
  - Budget: Orçamentos mensais por categoria
  - Investment: Investimentos do usuário
  - FinancialGoal: Metas financeiras
  - RodaDaVidaEntry: Registros para acompanhamento de métricas pessoais

## Próximos Passos

### Implementação do Backend
1. Estruturar diretórios conforme sugerido no README:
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

2. Implementar rotas principais:
   - Webhook para o agente WhatsApp
   - Autenticação com Google OAuth
   - API para o frontend (dashboard, transações)

3. Implementar serviço de parsing de mensagens do WhatsApp

### Considerações
- Segurança: Implementar validação de dados com Zod
- Multi-tenant: Garantir isolamento de dados entre usuários
- Performance: Adicionar índices adequados para consultas frequentes
