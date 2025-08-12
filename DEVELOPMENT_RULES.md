# 🛡️ REGRAS DE DESENVOLVIMENTO - PLATAFORMA FINANCEIRA

## ⚠️ ATENÇÃO DESENVOLVEDORES E IAs

Este documento estabelece **REGRAS OBRIGATÓRIAS** para manter a integridade e estabilidade do sistema.

---

## 🚫 PROIBIÇÕES ABSOLUTAS

### 1. **NÃO ALTERE O SERVIDOR PRINCIPAL**
- ❌ NÃO reescreva `src/server.ts` sem autorização
- ❌ NÃO mude a porta padrão (3001)
- ❌ NÃO adicione middlewares sem verificar compatibilidade

### 2. **NÃO QUEBRE DEPENDÊNCIAS**
- ❌ NÃO instale packages desnecessários 
- ❌ NÃO remova dependências existentes
- ❌ NÃO mude versões de packages sem teste

### 3. **NÃO ALTERE CONFIGURAÇÕES CRÍTICAS**
- ❌ NÃO mude `tsconfig.json` (especialmente `exactOptionalPropertyTypes`)
- ❌ NÃO altere imports `.js` em arquivos `.ts` (ESM obrigatório)
- ❌ NÃO remova autenticação de rotas protegidas

---

## ✅ OBRIGAÇÕES ESSENCIAIS

### 1. **TESTE SEMPRE**
```bash
# EXECUTE ESTES COMANDOS ANTES DE QUALQUER COMMIT:
npm run build
node test-api.js
npm run dev # Verificar se inicia sem erros
```

### 2. **MANTENHA COMPATIBILIDADE**
- ✅ Preserve estrutura de rotas existentes
- ✅ Mantenha contratos de API
- ✅ Teste funcionalidades existentes

### 3. **SIGA PADRÕES**
- ✅ Use Zod para validação
- ✅ Trate erros adequadamente
- ✅ Documente novas funcionalidades

---

## 🔧 ESTRUTURA PROTEGIDA

### Arquivos CRÍTICOS (NÃO ALTERAR sem autorização):
```
src/server.ts           ← SERVIDOR PRINCIPAL
package.json            ← DEPENDÊNCIAS E SCRIPTS
tsconfig.json          ← CONFIGURAÇÃO TYPESCRIPT
test-api.js            ← TESTES FUNCIONAIS
.env                   ← VARIÁVEIS DE AMBIENTE
```

### Estrutura de Rotas ESTABELECIDA:
```
GET  /                 ← Health check
GET  /auth/google      ← OAuth (302 redirect)
GET  /agent/status     ← Status do agente (401)
GET  /api/transactions ← Lista transações (401)
GET  /api/categories   ← Lista categorias (401)
```

---

## 🚨 VALIDAÇÕES OBRIGATÓRIAS

### Antes de qualquer alteração:
1. **Leia este documento completamente**
2. **Execute os testes atuais**
3. **Verifique se o servidor está funcionando**
4. **Identifique impactos nas funcionalidades existentes**

### Durante as alterações:
1. **Faça alterações incrementais**
2. **Teste após cada mudança**
3. **Mantenha backups de arquivos críticos**

### Após as alterações:
1. **Execute `npm run build`**
2. **Execute `node test-api.js`**
3. **Verifique se todas as rotas respondem corretamente**
4. **Documente mudanças significativas**

---

## 🎯 METAS DE QUALIDADE

### Performance:
- ⚡ Servidor deve iniciar em menos de 5 segundos
- ⚡ Rotas devem responder em menos de 1 segundo
- ⚡ Build deve completar sem erros

### Estabilidade:
- 🛡️ Todas as rotas testadas devem passar
- 🛡️ Não deve haver vazamentos de memória
- 🛡️ Tratamento adequado de erros

### Segurança:
- 🔒 Autenticação obrigatória em rotas sensíveis
- 🔒 Validação de entrada em todas as rotas
- 🔒 Não exposição de informações sensíveis

---

## 📞 SUPORTE E ESCALAÇÃO

### Em caso de problemas:
1. **Consulte o arquivo AGENT.md**
2. **Verifique logs de erro**
3. **Execute testes diagnósticos**
4. **Documente o problema encontrado**

### Para novas funcionalidades:
1. **Proponha a mudança antes de implementar**
2. **Crie testes para a nova funcionalidade**
3. **Documente a implementação**
4. **Verifique compatibilidade com sistema existente**

---

## 🏆 RESPONSABILIDADES

### Toda IA ou desenvolvedor DEVE:
- 📖 Ler esta documentação antes de começar
- 🧪 Testar todas as alterações
- 📝 Documentar mudanças importantes
- 🔍 Verificar impactos no sistema

### É PROIBIDO:
- 🚫 Alterar arquivos críticos sem autorização
- 🚫 Quebrar funcionalidades existentes
- 🚫 Implementar sem testes
- 🚫 Ignorar estas regras

---

**⚠️ VIOLAÇÕES DESTAS REGRAS PODEM RESULTAR EM INSTABILIDADE DO SISTEMA**

**📅 Atualizado em**: 12/08/2025  
**🔄 Versão**: 1.0.0  
**👨‍💻 Mantido por**: Equipe de Desenvolvimento
