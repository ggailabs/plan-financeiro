import { Request, Response } from 'express';
import { prisma } from '../server.js';
import { z } from 'zod';
import { TransactionType } from '@prisma/client';

// Schema de validação para filtros de transações
const transactionFilterSchema = z.object({
  month: z.string().regex(/^\d{1,2}$/).transform(Number).optional(),
  year: z.string().regex(/^\d{4}$/).transform(Number).optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  categoryId: z.string().optional(),
  startDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
  endDate: z.string().optional().transform(val => val ? new Date(val) : undefined),
});

// Schema para criação de transação
const createTransactionSchema = z.object({
  type: z.enum(['INCOME', 'EXPENSE']),
  amount: z.number().positive(),
  description: z.string().min(1).max(255),
  date: z.string().transform(val => new Date(val)),
  categoryId: z.string().optional(),
});

/**
 * Retorna um resumo do dashboard financeiro do usuário
 */
export async function getDashboardSummary(req: Request, res: Response): Promise<Response> {
    try {
      // Verificar se o usuário está autenticado
      if (!req.userId) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }
      
      // Obter mês e ano atual (ou do query param)
      const now = new Date();
      const month = parseInt(req.query.month as string) || now.getMonth() + 1; // +1 porque getMonth() retorna 0-11
      const year = parseInt(req.query.year as string) || now.getFullYear();
      
      // Calcular datas de início e fim do mês
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0); // Último dia do mês
      
      // Buscar todas as transações do mês para o usuário
      const transactions = await prisma.transaction.findMany({
        where: {
          userId: req.userId,
          date: {
            gte: startDate,
            lte: endDate
          }
        },
        include: {
          category: true
        }
      });
      
      // Calcular totais
      const totalIncome = transactions
        .filter(t => t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + t.amount, 0);
        
      const totalExpense = transactions
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + t.amount, 0);
        
      const balance = totalIncome - totalExpense;
      
      // Buscar orçamentos do mês
      const budgets = await prisma.budget.findMany({
        where: {
          userId: req.userId,
          month,
          year
        },
        include: {
          category: true
        }
      });
      
      // Calcular gastos por categoria
      const expensesByCategory = transactions
        .filter(t => t.type === TransactionType.EXPENSE && t.categoryId)
        .reduce((acc: Record<string, { spent: number, budget: number, name: string }>, t) => {
          const categoryId = t.categoryId as string;
          if (!acc[categoryId]) {
            acc[categoryId] = {
              spent: 0,
              budget: 0,
              name: t.category?.name || 'Sem categoria'
            };
          }
          acc[categoryId].spent += t.amount;
          return acc;
        }, {});
      
      // Adicionar informações de orçamento
      budgets.forEach(budget => {
        if (!expensesByCategory[budget.categoryId]) {
          expensesByCategory[budget.categoryId] = {
            spent: 0,
            budget: budget.amount,
            name: budget.category?.name || 'Categoria sem nome'
          };
        } else {
          expensesByCategory[budget.categoryId]!.budget = budget.amount;
        }
      });
      
      // Retornar o resumo do dashboard
      return res.status(200).json({
        summary: {
          month,
          year,
          totalIncome,
          totalExpense,
          balance
        },
        categories: Object.values(expensesByCategory),
        recentTransactions: transactions
          .sort((a, b) => b.date.getTime() - a.date.getTime())
          .slice(0, 5)
          .map(t => ({
            id: t.id,
            type: t.type,
            amount: t.amount,
            description: t.description,
            date: t.date,
            category: t.category?.name
          }))
      });
      
    } catch (error) {
      console.error('Erro ao buscar resumo do dashboard:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}

/**
 * Lista as transações do usuário com filtros opcionais
 */
export async function listTransactions(req: Request, res: Response): Promise<Response> {
    try {
      // Verificar se o usuário está autenticado
      if (!req.userId) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }
      
      // Validar e processar os filtros da query
      const validationResult = transactionFilterSchema.safeParse(req.query);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Parâmetros de filtro inválidos', 
          details: validationResult.error.format() 
        });
      }
      
      const filters = validationResult.data;
      
      // Construir o where para a consulta
      const where: any = { userId: req.userId };
      
      // Aplicar filtros se fornecidos
      if (filters.type) {
        where.type = filters.type;
      }
      
      if (filters.categoryId) {
        where.categoryId = filters.categoryId;
      }
      
      // Filtrar por mês/ano ou intervalo de datas
      if (filters.month && filters.year) {
        const startDate = new Date(filters.year, filters.month - 1, 1);
        const endDate = new Date(filters.year, filters.month, 0); // Último dia do mês
        
        where.date = {
          gte: startDate,
          lte: endDate
        };
      } else if (filters.startDate || filters.endDate) {
        where.date = {};
        
        if (filters.startDate) {
          where.date.gte = filters.startDate;
        }
        
        if (filters.endDate) {
          where.date.lte = filters.endDate;
        }
      }
      
      // Buscar as transações com paginação
      const page = parseInt(req.query.page as string) || 1;
      const pageSize = parseInt(req.query.pageSize as string) || 20;
      const skip = (page - 1) * pageSize;
      
      const [transactions, total] = await Promise.all([
        prisma.transaction.findMany({
          where,
          include: {
            category: true
          },
          orderBy: {
            date: 'desc'
          },
          skip,
          take: pageSize
        }),
        prisma.transaction.count({ where })
      ]);
      
      // Calcular informações de paginação
      const totalPages = Math.ceil(total / pageSize);
      
      return res.status(200).json({
        transactions: transactions.map(t => ({
          id: t.id,
          type: t.type,
          amount: t.amount,
          description: t.description,
          date: t.date,
          category: t.category?.name,
          categoryId: t.categoryId
        })),
        pagination: {
          page,
          pageSize,
          total,
          totalPages
        }
      });
      
    } catch (error) {
      console.error('Erro ao listar transações:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}

/**
 * Cria uma nova transação
 */
export async function createTransaction(req: Request, res: Response): Promise<Response> {
    try {
      // Verificar se o usuário está autenticado
      if (!req.userId) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }
      
      // Validar dados da transação
      const validationResult = createTransactionSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Dados inválidos', 
          details: validationResult.error.format() 
        });
      }
      
      const transactionData = validationResult.data;
      
      // Se uma categoria foi especificada, verificar se ela existe
      if (transactionData.categoryId) {
        const category = await prisma.category.findUnique({
          where: { id: transactionData.categoryId }
        });
        
        if (!category) {
          return res.status(404).json({ error: 'Categoria não encontrada' });
        }
        
        // Verificar se o tipo da categoria corresponde ao tipo da transação
        if (category.type !== transactionData.type) {
          return res.status(400).json({ 
            error: 'Tipo de categoria incompatível com o tipo de transação' 
          });
        }
      }
      
      // Criar a transação
      const transaction = await prisma.transaction.create({
        data: {
          ...transactionData,
          userId: req.userId,
          categoryId: transactionData.categoryId || null
        },
        include: {
          category: true
        }
      });
      
      return res.status(201).json({
        success: true,
        transaction: {
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          date: transaction.date,
          category: transaction.category?.name || null,
          categoryId: transaction.categoryId
        }
      });
      
    } catch (error) {
      console.error('Erro ao criar transação:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}

/**
 * Busca uma transação específica
 */
export async function getTransaction(req: Request, res: Response): Promise<Response> {
    try {
      // Verificar se o usuário está autenticado
      if (!req.userId) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }
      
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({ error: 'ID da transação é obrigatório' });
      }
      
      // Buscar a transação
      const transaction = await prisma.transaction.findUnique({
        where: { id },
        include: {
          category: true
        }
      });
      
      // Verificar se a transação existe
      if (!transaction) {
        return res.status(404).json({ error: 'Transação não encontrada' });
      }
      
      // Verificar se a transação pertence ao usuário
      if (transaction.userId !== req.userId) {
        return res.status(403).json({ error: 'Acesso negado' });
      }
      
      return res.status(200).json({
        transaction: {
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          date: transaction.date,
          category: transaction.category?.name || null,
          categoryId: transaction.categoryId
        }
      });
      
    } catch (error) {
      console.error('Erro ao buscar transação:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}

/**
 * Atualiza uma transação existente
 */
export async function updateTransaction(req: Request, res: Response): Promise<Response> {
    try {
      // Verificar se o usuário está autenticado
      if (!req.userId) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }
      
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({ error: 'ID da transação é obrigatório' });
      }
      
      // Buscar a transação para verificar se existe e pertence ao usuário
      const existingTransaction = await prisma.transaction.findUnique({
        where: { id }
      });
      
      // Verificar se a transação existe
      if (!existingTransaction) {
        return res.status(404).json({ error: 'Transação não encontrada' });
      }
      
      // Verificar se a transação pertence ao usuário
      if (existingTransaction.userId !== req.userId) {
        return res.status(403).json({ error: 'Acesso negado' });
      }
      
      // Validar dados da atualização
      const validationResult = createTransactionSchema.partial().safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Dados inválidos', 
          details: validationResult.error.format() 
        });
      }
      
      const updateData = validationResult.data;
      
      // Se uma categoria foi especificada, verificar se ela existe
      if (updateData.categoryId) {
        const category = await prisma.category.findUnique({
          where: { id: updateData.categoryId }
        });
        
        if (!category) {
          return res.status(404).json({ error: 'Categoria não encontrada' });
        }
        
        // Verificar se o tipo da categoria corresponde ao tipo da transação
        const transactionType = updateData.type || existingTransaction.type;
        if (category.type !== transactionType) {
          return res.status(400).json({ 
            error: 'Tipo de categoria incompatível com o tipo de transação' 
          });
        }
      }
      
      // Atualizar a transação
      const transaction = await prisma.transaction.update({
        where: { id },
        data: {
          ...updateData,
          categoryId: updateData.categoryId || null
        },
        include: {
          category: true
        }
      });
      
      return res.status(200).json({
        success: true,
        transaction: {
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          date: transaction.date,
          category: transaction.category?.name || null,
          categoryId: transaction.categoryId
        }
      });
      
    } catch (error) {
      console.error('Erro ao atualizar transação:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}

/**
 * Remove uma transação
 */
export async function deleteTransaction(req: Request, res: Response): Promise<Response> {
    try {
      // Verificar se o usuário está autenticado
      if (!req.userId) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }
      
      const { id } = req.params;
      
      if (!id) {
        return res.status(400).json({ error: 'ID da transação é obrigatório' });
      }
      
      // Buscar a transação para verificar se existe e pertence ao usuário
      const existingTransaction = await prisma.transaction.findUnique({
        where: { id }
      });
      
      // Verificar se a transação existe
      if (!existingTransaction) {
        return res.status(404).json({ error: 'Transação não encontrada' });
      }
      
      // Verificar se a transação pertence ao usuário
      if (existingTransaction.userId !== req.userId) {
        return res.status(403).json({ error: 'Acesso negado' });
      }
      
      // Remover a transação
      await prisma.transaction.delete({
        where: { id }
      });
      
      return res.status(200).json({
        success: true,
        message: 'Transação removida com sucesso'
      });
      
    } catch (error) {
      console.error('Erro ao remover transação:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}
