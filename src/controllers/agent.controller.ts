import { prisma } from '../server.js';
import { MessageParserService } from '../services/messageParser.service.js';
import { z } from 'zod';

// Tipos do TypeScript para Express
import { Request, Response } from 'express';

// Schema de validação para o webhook do WhatsApp
const webhookSchema = z.object({
  from: z.string().min(10).max(20), // Número de telefone (ex: 5511999998888)
  message: z.string().min(1).max(1000) // Conteúdo da mensagem
});

// Instanciar o serviço de parser de mensagens
const messageParser = new MessageParserService();

/**
 * Processa mensagens recebidas do webhook do WhatsApp
 */
export async function processMessage(req: Request, res: Response): Promise<Response> {
    try {
      // Validar o corpo da requisição
      const validationResult = webhookSchema.safeParse(req.body);
      
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Dados inválidos', 
          details: validationResult.error.format() 
        });
      }
      
      const { from, message } = validationResult.data;
      
      // Buscar usuário pelo número de telefone
      const user = await prisma.user.findUnique({
        where: { phoneNumber: from }
      });
      
      if (!user) {
        return res.status(404).json({ 
          error: 'Usuário não encontrado',
          message: 'Número de telefone não está registrado no sistema'
        });
      }
      
      // Analisar a mensagem para extrair informações financeiras
      const parsedMessage = messageParser.parseMessage(message);
      
      // Buscar categoria com base no palpite (ou criar uma padrão se não encontrar)
      let categoryId: string | undefined = undefined;
      
      if (parsedMessage.categoryGuess) {
        const category = await prisma.category.findFirst({
          where: {
            name: parsedMessage.categoryGuess,
            type: parsedMessage.type
          }
        });
        
        if (category) {
          categoryId = category.id;
        }
      }
      
      // Criar a transação no banco de dados
      const transaction = await prisma.transaction.create({
        data: {
          userId: user.id,
          type: parsedMessage.type,
          amount: parsedMessage.amount,
          description: parsedMessage.description,
          date: parsedMessage.date || new Date(),
          ...(categoryId && { categoryId })
        }
      });
      
      // Retornar resposta de sucesso
      return res.status(201).json({
        success: true,
        message: 'Transação registrada com sucesso',
        transaction: {
          id: transaction.id,
          type: transaction.type,
          amount: transaction.amount,
          description: transaction.description,
          date: transaction.date
        }
      });
      
    } catch (error) {
      console.error('Erro ao processar mensagem do WhatsApp:', error);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }

