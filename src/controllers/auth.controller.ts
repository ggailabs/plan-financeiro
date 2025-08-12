import { prisma } from '../server.js';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

// Tipos do TypeScript para Express
import { Request, Response } from 'express';

// Schema de validação para o callback do Google
const googleCallbackSchema = z.object({
  googleToken: z.string().min(10)
});

/**
 * Processa o callback do Google OAuth
 */
export async function googleCallback(req: Request, res: Response): Promise<Response> {
    try {
      // Validar o corpo da requisição
      const validationResult = googleCallbackSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Dados inválidos', 
          details: validationResult.error.format() 
        });
      }
      
      const { googleToken } = validationResult.data;
      
      // Em um ambiente real, verificaríamos o token com a API do Google
      // Para o MVP, vamos simular a verificação e extração de dados
      
      // Simulação de verificação do token e extração de dados
      // Verificar o token do Google (em produção, isso seria feito com a API do Google)
      const googleUserData = await mockVerifyGoogleToken(googleToken);
      
      if (!googleUserData) {
        return res.status(401).json({ error: 'Token do Google inválido' });
      }
      
      // Buscar ou criar usuário com base nos dados do Google
      const user = await prisma.user.upsert({
        where: { 
          googleId: googleUserData.googleId 
        },
        update: {
          name: googleUserData.name,
          email: googleUserData.email
        },
        create: {
          googleId: googleUserData.googleId,
          email: googleUserData.email,
          name: googleUserData.name
        }
      });
      
      // Gerar JWT para o usuário
      const jwtSecret = process.env.JWT_SECRET;
      if (!jwtSecret) {
        console.error('JWT_SECRET não definido no ambiente');
        return res.status(500).json({ error: 'Erro de configuração do servidor' });
      }
      
      const token = jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: '7d' });
      
      // Retornar o token JWT e dados básicos do usuário
      return res.status(200).json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      });
      
    } catch (error) {
      console.error('Erro no callback do Google:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}

/**
 * Atualiza o número de telefone do usuário
 */
export async function updatePhoneNumber(req: Request, res: Response): Promise<Response> {
    try {
      // Verificar se o usuário está autenticado
      if (!req.userId) {
        return res.status(401).json({ error: 'Usuário não autenticado' });
      }
      
      // Validar o número de telefone
      const phoneSchema = z.object({
        phoneNumber: z.string().min(10).max(20)
      });
      
      const validationResult = phoneSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Número de telefone inválido', 
          details: validationResult.error.format() 
        });
      }
      
      const { phoneNumber } = validationResult.data;
      
      // Verificar se o número já está em uso por outro usuário
      const existingUser = await prisma.user.findUnique({
        where: { phoneNumber }
      });
      
      if (existingUser && existingUser.id !== req.userId) {
        return res.status(409).json({ error: 'Este número de telefone já está em uso por outro usuário' });
      }
      
      // Atualizar o número de telefone do usuário
      const updatedUser = await prisma.user.update({
        where: { id: req.userId },
        data: { phoneNumber }
      });
      
      return res.status(200).json({
        success: true,
        message: 'Número de telefone atualizado com sucesso',
        user: {
          id: updatedUser.id,
          name: updatedUser.name,
          email: updatedUser.email,
          phoneNumber: updatedUser.phoneNumber
        }
      });
      
    } catch (error) {
      console.error('Erro ao atualizar número de telefone:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
}

/**
 * Mock para verificação do token do Google
 * Em produção, seria substituído pela verificação real usando a API do Google
 */
async function mockVerifyGoogleToken(token: string): Promise<{ googleId: string; email: string; name: string } | null> {
    // Simulação de verificação - em produção, isso seria feito com a API do Google
    if (token.length < 20) {
      return null;
    }
    
    // Simular a extração de dados do token
    // Em um ambiente real, isso viria da resposta da API do Google
    return {
      googleId: `google_${token.substring(0, 10)}`,
      email: `user_${token.substring(0, 5)}@example.com`,
      name: `Usuário ${token.substring(0, 5)}`
    };
}

// Exportações já feitas via export function
