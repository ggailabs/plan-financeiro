import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

/**
 * @route GET /auth/google
 * @desc Inicia o processo de autenticação com Google OAuth
 * @access Public
 */
router.get('/google', (req, res) => {
  // Redirecionar para Google OAuth
  res.redirect('https://accounts.google.com/oauth/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT_URI&response_type=code&scope=openid%20email%20profile');
});

/**
 * @route POST /auth/google/callback
 * @desc Processa o callback do Google OAuth
 * @access Public
 */
router.post('/google/callback', authController.googleCallback);

/**
 * @route PUT /auth/phone
 * @desc Atualiza o número de telefone do usuário para integração com WhatsApp
 * @access Private
 */
router.put('/phone', authMiddleware, authController.updatePhoneNumber);

export default router;
