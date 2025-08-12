import jwt from 'jsonwebtoken';
import { prisma } from '../server.js';

// Tipos do TypeScript para Express
import { Request, Response, NextFunction } from 'express';

// Estender a interface Request para incluir o userId
declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Verificar se o header Authorization está presente
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ error: 'Token de autenticação não fornecido' });
    }

    // Extrair o token do header (formato: "Bearer TOKEN")
    const token = authHeader.split(' ')[1];
    if (!token) {
      return res.status(401).json({ error: 'Formato de token inválido' });
    }

    // Verificar e decodificar o token
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('JWT_SECRET não definido no ambiente');
      return res.status(500).json({ error: 'Erro de configuração do servidor' });
    }

    // Decodificar o token
    const decoded = jwt.verify(token, jwtSecret) as { userId: string };
    
    // Verificar se o usuário existe
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      return res.status(401).json({ error: 'Usuário não encontrado' });
    }

    // Adicionar o userId ao objeto request para uso nas rotas protegidas
    req.userId = decoded.userId;
    
    // Prosseguir para o próximo middleware ou rota
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
    
    console.error('Erro no middleware de autenticação:', error);
    return res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

export { authMiddleware };
