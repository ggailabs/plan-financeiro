import { prisma } from '../server.js';
import { Request, Response } from 'express';
import { z } from 'zod';

// Schema de validação para categorias
const categorySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['INCOME', 'EXPENSE'])
});

const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional()
});

interface AuthenticatedRequest extends Request {
  userId?: string;
}

/**
 * @desc Lista todas as categorias do sistema
 * @route GET /api/categories
 * @access Private
 */
export async function listCategories(req: AuthenticatedRequest, res: Response): Promise<Response> {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        name: 'asc'
      }
    });

    return res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Erro ao listar categorias:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao buscar categorias' 
    });
  }
}

/**
 * @desc Cria uma nova categoria
 * @route POST /api/categories
 * @access Private
 */
export async function createCategory(req: AuthenticatedRequest, res: Response): Promise<Response> {
  try {
    const validationResult = categorySchema.safeParse(req.body);
    
    if (!validationResult.success) {
      return res.status(400).json({ 
        success: false,
        error: 'Dados inválidos', 
        details: validationResult.error.format() 
      });
    }

    const { name, type } = validationResult.data;

    // Verificar se já existe uma categoria com o mesmo nome e tipo
    const existingCategory = await prisma.category.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive'
        },
        type
      }
    });

    if (existingCategory) {
      return res.status(409).json({ 
        success: false,
        error: 'Já existe uma categoria com este nome e tipo' 
      });
    }

    const category = await prisma.category.create({
      data: {
        name,
        type
      }
    });

    return res.status(201).json({
      success: true,
      data: category,
      message: 'Categoria criada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao criar categoria:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao criar categoria' 
    });
  }
}

/**
 * @desc Busca uma categoria específica
 * @route GET /api/categories/:id
 * @access Private
 */
export async function getCategory(req: AuthenticatedRequest, res: Response): Promise<Response> {
  try {
    const { id } = req.params;

    const category = await prisma.category.findUnique({
      where: { id }
    });

    if (!category) {
      return res.status(404).json({ 
        success: false,
        error: 'Categoria não encontrada' 
      });
    }

    return res.json({
      success: true,
      data: category
    });
  } catch (error) {
    console.error('Erro ao buscar categoria:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao buscar categoria' 
    });
  }
}

/**
 * @desc Atualiza uma categoria existente
 * @route PUT /api/categories/:id
 * @access Private
 */
export async function updateCategory(req: AuthenticatedRequest, res: Response): Promise<Response> {
  try {
    const { id } = req.params;
    const validationResult = updateCategorySchema.safeParse(req.body);

    if (!validationResult.success) {
      return res.status(400).json({ 
        success: false,
        error: 'Dados inválidos', 
        details: validationResult.error.format() 
      });
    }

    const { name, type } = validationResult.data;

    // Verificar se a categoria existe
    const existingCategory = await prisma.category.findUnique({
      where: { id }
    });

    if (!existingCategory) {
      return res.status(404).json({ 
        success: false,
        error: 'Categoria não encontrada' 
      });
    }

    // Se estiver atualizando o nome, verificar se já existe
    if (name) {
      const duplicateCategory = await prisma.category.findFirst({
        where: {
          name: {
            equals: name,
            mode: 'insensitive'
          },
          type: type || existingCategory.type,
          NOT: {
            id
          }
        }
      });

      if (duplicateCategory) {
        return res.status(409).json({ 
          success: false,
          error: 'Já existe uma categoria com este nome e tipo' 
        });
      }
    }

    const updatedCategory = await prisma.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(type && { type })
      }
    });

    return res.json({
      success: true,
      data: updatedCategory,
      message: 'Categoria atualizada com sucesso'
    });
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao atualizar categoria' 
    });
  }
}

/**
 * @desc Remove uma categoria
 * @route DELETE /api/categories/:id
 * @access Private
 */
export async function deleteCategory(req: AuthenticatedRequest, res: Response): Promise<Response> {
  try {
    const { id } = req.params;

    // Verificar se a categoria existe
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            transactions: true,
            budgets: true
          }
        }
      }
    });

    if (!category) {
      return res.status(404).json({ 
        success: false,
        error: 'Categoria não encontrada' 
      });
    }

    // Verificar se a categoria está sendo usada
    if (category._count.transactions > 0 || category._count.budgets > 0) {
      return res.status(409).json({ 
        success: false,
        error: 'Não é possível excluir esta categoria pois ela está sendo usada em transações ou orçamentos' 
      });
    }

    await prisma.category.delete({
      where: { id }
    });

    return res.json({
      success: true,
      message: 'Categoria removida com sucesso'
    });
  } catch (error) {
    console.error('Erro ao remover categoria:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao remover categoria' 
    });
  }
}

/**
 * @desc Retorna categorias agrupadas por tipo
 * @route GET /api/categories/grouped
 * @access Private
 */
export async function getCategoriesGrouped(req: AuthenticatedRequest, res: Response): Promise<Response> {
  try {
    const categories = await prisma.category.findMany({
      orderBy: {
        name: 'asc'
      }
    });

    const grouped = {
      income: categories.filter(c => c.type === 'INCOME'),
      expense: categories.filter(c => c.type === 'EXPENSE')
    };

    return res.json({
      success: true,
      data: grouped
    });
  } catch (error) {
    console.error('Erro ao buscar categorias agrupadas:', error);
    return res.status(500).json({ 
      success: false, 
      error: 'Erro ao buscar categorias' 
    });
  }
}
