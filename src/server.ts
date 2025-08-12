import express from 'express';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
// Importar rotas
import authRoutes from './routes/auth.routes.js';
import agentRoutes from './routes/agent.routes.js';
import transactionsRoutes from './routes/transactions.routes.js';
import categoriesRoutes from './routes/categories.routes.js';

// Carregar variáveis de ambiente
dotenv.config();

// Inicializar o Prisma Client
export const prisma = new PrismaClient();

// Inicializar o Express
const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(express.json());

// Rotas
app.use('/auth', authRoutes);
app.use('/agent', agentRoutes);
app.use('/api', transactionsRoutes);
app.use('/api/categories', categoriesRoutes);

// Rota de teste
app.get('/', (req, res) => {
  res.json({ message: 'API da Plataforma de Gestão Financeira está funcionando!' });
});

// Iniciar o servidor
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

// Tratamento de erros não capturados
process.on('unhandledRejection', (error) => {
  console.error('Erro não tratado:', error);
});

// Garantir que o Prisma Client seja fechado quando a aplicação terminar
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
