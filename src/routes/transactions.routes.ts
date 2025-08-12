import { Router } from 'express';
import * as transactionsController from '../controllers/transactions.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Aplicar o middleware de autenticação em todas as rotas
router.use(authMiddleware);

/**
 * @route GET /dashboard/summary
 * @desc Retorna um resumo do dashboard financeiro do usuário
 * @access Private
 */
router.get('/dashboard/summary', transactionsController.getDashboardSummary);

/**
 * @route GET /transactions
 * @desc Lista as transações do usuário com filtros opcionais
 * @access Private
 */
router.get('/transactions', transactionsController.listTransactions);

/**
 * @route POST /transactions
 * @desc Cria uma nova transação
 * @access Private
 */
router.post('/transactions', transactionsController.createTransaction);

/**
 * @route GET /transactions/:id
 * @desc Busca uma transação específica
 * @access Private
 */
router.get('/transactions/:id', transactionsController.getTransaction);

/**
 * @route PUT /transactions/:id
 * @desc Atualiza uma transação existente
 * @access Private
 */
router.put('/transactions/:id', transactionsController.updateTransaction);

/**
 * @route DELETE /transactions/:id
 * @desc Remove uma transação
 * @access Private
 */
router.delete('/transactions/:id', transactionsController.deleteTransaction);

export default router;
