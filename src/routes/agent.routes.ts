import { Router } from 'express';
import * as agentController from '../controllers/agent.controller.js';

const router = Router();

/**
 * @route GET /agent/status
 * @desc Verifica o status do agente (requer autenticação)
 * @access Private
 */
router.get('/status', (req, res) => {
  // Verificar se há token de autenticação
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token de autenticação não fornecido' });
  }
  
  res.json({ status: 'online', message: 'Agente está funcionando' });
});

/**
 * @route POST /agent/webhook/message
 * @desc Recebe mensagens do webhook do WhatsApp
 * @access Public
 */
router.post('/webhook/message', agentController.processMessage);

export default router;
