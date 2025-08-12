# AGENT.md - Regras de Desenvolvimento

## 🚨 IMPORTANTE: LEIA ANTES DE FAZER QUALQUER ALTERAÇÃO

Este arquivo contém regras essenciais para manter a integridade do projeto. **TODAS as IAs devem seguir estas diretrizes rigorosamente.**

---

## 📋 REGRAS FUNDAMENTAIS

### 🔴 O QUE NUNCA FAZER

1. **NUNCA altere a estrutura do servidor sem permissão explícita**
2. **NUNCA adicione dependências sem verificar se já existem**
3. **NUNCA mude a porta padrão (3001) sem confirmação**
4. **NUNCA remova middleware de autenticação das rotas protegidas**
5. **NUNCA altere imports de arquivos .js para .ts (são necessários para ESM)**
6. **NUNCA reescreva o arquivo server.ts completamente**

### ✅ O QUE SEMPRE FAZER

1. **SEMPRE execute `npm run build` antes de testar**
2. **SEMPRE teste o servidor após alterações**
3. **SEMPRE mantenha a compatibilidade com a estrutura atual**
4. **SEMPRE documente novas funcionalidades**
5. **SEMPRE verifique se não há erros TypeScript**

---

## 🏗️ ESTRUTURA DO PROJETO

```
src/
├── controllers/          # Controladores das rotas
│   ├── auth.controller.ts
│   ├── agent.controller.ts
│   ├── transactions.controller.ts
│   └── categories.controller.ts
├── routes/              # Definições das rotas
│   ├── auth.routes.ts
│   ├── agent.routes.ts
│   ├── transactions.routes.ts
│   └── categories.routes.ts
├── middlewares/         # Middlewares personalizados
│   └── auth.middleware.ts
├── services/           # Lógica de negócio
│   └── messageParser.service.ts
└── server.ts           # Servidor principal
```

### 📍 ROTAS ATUAIS FUNCIONAIS

- `GET /` - Health check básico
- `GET /auth/google` - Autenticação OAuth (302 redirect)
- `GET /agent/status` - Status do agente (401 se não autenticado)
- `GET /api/transactions` - Lista transações (401 se não autenticado)
- `GET /api/categories` - Lista categorias (401 se não autenticado)

---

## ⚙️ COMANDOS ESSENCIAIS

### Build e Desenvolvimento
```bash
npm run build          # Compilar TypeScript
npm run dev           # Executar em desenvolvimento (porta 3001)
npm run start         # Executar versão compilada
node test-api.js      # Testar todas as rotas
```

### Linting e Verificação
```bash
npx tsc --noEmit      # Verificar erros TypeScript
npm run build         # Build completo
```

---

## 🔧 CONFIGURAÇÃO TÉCNICA

### TypeScript (tsconfig.json)
- **Module**: NodeNext (ESM)
- **Target**: ESNext  
- **exactOptionalPropertyTypes**: false (NÃO MUDAR)
- **Imports**: Usar extensão .js para arquivos .ts (padrão ESM)

### Dependências Importantes
- **tsx**: Para execução TypeScript (NÃO substituir por ts-node)
- **prisma**: ORM para banco de dados
- **express**: Framework web
- **zod**: Validação de schemas
- **jsonwebtoken**: Autenticação JWT

---

## 🛡️ REGRAS DE SEGURANÇA

1. **Autenticação Obrigatória**: Rotas `/api/*` devem usar `authMiddleware`
2. **Validação de Entrada**: Sempre validar dados com Zod schemas
3. **Não Expor Erros**: Nunca retornar stack traces para o cliente
4. **IDs Obrigatórios**: Sempre verificar se `req.params.id` existe

---

## 📝 PADRÕES DE CÓDIGO

### Controllers
```typescript
export async function functionName(req: Request, res: Response): Promise<Response> {
  try {
    // Verificar autenticação se necessário
    if (!req.userId) {
      return res.status(401).json({ error: 'Usuário não autenticado' });
    }
    
    // Validar parâmetros
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'ID é obrigatório' });
    }
    
    // Lógica do controller
    
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error('Erro:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
}
```

### Routes
```typescript
import { Router } from 'express';
import * as controller from '../controllers/controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Para rotas protegidas
router.use(authMiddleware);

// Definir rotas
router.get('/', controller.list);
router.post('/', controller.create);

export default router;
```

---

## 🔄 PROCESSO DE ALTERAÇÕES

1. **Antes de alterar qualquer arquivo**:
   - Leia este AGENT.md completamente
   - Entenda a funcionalidade atual
   - Teste o sistema existente

2. **Durante as alterações**:
   - Faça alterações incrementais
   - Teste após cada mudança
   - Execute `npm run build` frequentemente

3. **Após as alterações**:
   - Execute todos os testes
   - Verifique se o servidor inicia corretamente
   - Execute `node test-api.js` para validar rotas

---

## 🚨 AVISOS CRÍTICOS

### ⚠️ NÃO TOQUE NESTES ARQUIVOS SEM EXTREMA NECESSIDADE:
- `src/server.ts` - Servidor principal configurado
- `package.json` - Scripts funcionais
- `tsconfig.json` - Configuração TypeScript estável

### ⚠️ CUIDADO COM:
- Imports de arquivos .js em .ts (necessário para ESM)
- Middleware de autenticação nas rotas
- Porta 3001 (pode conflitar com outros serviços)
- Dependências desnecessárias (verificar antes de adicionar)

---

## 📊 STATUS ATUAL DO SISTEMA

**✅ FUNCIONAL:**
- Servidor executando na porta 3001
- Todas as rotas testadas e funcionando
- TypeScript compilando sem erros
- Sistema de autenticação implementado
- CRUD de transações funcionando
- CRUD de categorias funcionando

**🔄 EM DESENVOLVIMENTO:**
- Integração completa com WhatsApp
- Dashboard de métricas
- Relatórios avançados

---

## 🆘 TROUBLESHOOTING

### Problemas Comuns:

1. **Erro "Module not found"**:
   - Verificar imports .js em arquivos .ts
   - Verificar se dependência está instalada

2. **Servidor não inicia**:
   - Verificar porta 3001 disponível
   - Executar `npm run build` primeiro
   - Verificar erros no console

3. **Rotas retornam 404**:
   - Verificar se router foi exportado corretamente
   - Verificar se foi importado no server.ts
   - Verificar prefixos das rotas

### Como Pedir Ajuda:
1. Descreva exatamente o que tentou fazer
2. Inclua mensagens de erro completas
3. Mencione quais arquivos foram alterados
4. Execute `node test-api.js` e compartilhe o resultado

---

**Data da última atualização**: 12/08/2025
**Versão do sistema**: 1.0.0
**Responsável**: Sistema de IA Amp
