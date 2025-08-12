# Multiplique - Frontend

Frontend da plataforma de gestão financeira Multiplique, desenvolvido em React + TypeScript + Tailwind CSS.

## 🚀 Funcionalidades

- **Dashboard Financeiro**: Visão geral das finanças com gráficos e métricas
- **Roda da Vida Financeira**: Avaliação visual do desenvolvimento financeiro
- **Integração WhatsApp**: Interface para gerenciar transações via WhatsApp
- **Gestão de Transações**: CRUD completo de receitas e despesas
- **Categorização**: Organização de transações por categorias
- **Orçamentos**: Controle de gastos por categoria
- **Autenticação**: Login via Google OAuth

## 🛠️ Tecnologias

- **React 18** - Framework frontend
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Framework CSS utilitário
- **Vite** - Build tool e dev server
- **React Router** - Roteamento
- **Axios** - Cliente HTTP
- **Recharts** - Gráficos e visualizações
- **Heroicons** - Ícones
- **date-fns** - Manipulação de datas

## 🎨 Design System

O frontend segue a identidade visual da marca Multiplique:

### Cores
- **Primary**: `#8B4513` (Marrom principal)
- **Secondary**: `#D2B48C` (Bege/tan)
- **Accent**: `#CD853F` (Peru/bronze)
- **Light**: `#F5E6D3` (Bege claro)
- **Orange**: `#FF8C00` (Laranja para gráficos)

### Componentes
- Cards com bordas arredondadas e sombras suaves
- Botões com gradientes e estados de hover
- Inputs com foco em acessibilidade
- Layout responsivo mobile-first

## 📱 Funcionalidades Principais

### Dashboard
- Resumo financeiro mensal
- Gráficos de receitas vs despesas
- Transações recentes
- Status do orçamento por categoria
- Indicadores de performance

### Roda da Vida Financeira
- Gráfico radar interativo
- 10 quesitos de avaliação financeira
- Comparação temporal (antes/depois)
- Pontuação média e insights
- Formulário de autoavaliação

### Integração WhatsApp
- Status de conexão
- Instruções de uso
- Exemplos de mensagens
- Histórico de transações via WhatsApp

## 🚀 Como executar

1. **Instalar dependências**:
```bash
cd frontend
npm install
```

2. **Configurar variáveis de ambiente**:
```bash
cp .env.example .env
# Editar .env com as configurações necessárias
```

3. **Executar em desenvolvimento**:
```bash
npm run dev
```

4. **Build para produção**:
```bash
npm run build
```

## 📁 Estrutura do Projeto

```
frontend/
├── src/
│   ├── components/          # Componentes reutilizáveis
│   │   ├── Layout/         # Layout principal e navegação
│   │   ├── Dashboard/      # Componentes do dashboard
│   │   └── RodaDaVida/     # Componentes da Roda da Vida
│   ├── contexts/           # Contextos React (Auth, etc.)
│   ├── pages/              # Páginas da aplicação
│   ├── services/           # Serviços e API calls
│   ├── types/              # Definições TypeScript
│   └── utils/              # Utilitários
├── public/                 # Arquivos estáticos
└── dist/                   # Build de produção
```

## 🔐 Autenticação

O sistema utiliza JWT tokens para autenticação:
- Login via Google OAuth (simulado no desenvolvimento)
- Token armazenado no localStorage
- Interceptors Axios para requisições autenticadas
- Rotas protegidas com React Router

## 📊 Integração com Backend

O frontend consome a API REST do backend:
- Base URL configurável via variável de ambiente
- Tratamento de erros centralizado
- Loading states e feedback visual
- Paginação e filtros

## 🎯 Próximas Funcionalidades

- [ ] Gestão completa de transações
- [ ] Configuração de orçamentos
- [ ] Relatórios e exportação
- [ ] Metas financeiras
- [ ] Investimentos
- [ ] Notificações push
- [ ] Modo offline
- [ ] Temas personalizáveis

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.