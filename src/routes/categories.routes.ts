import { Router } from 'express';
import { 
  listCategories, 
  createCategory, 
  getCategory, 
  updateCategory, 
  deleteCategory,
  getCategoriesGrouped 
} from '../controllers/categories.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas as rotas requerem autenticação
router.use(authMiddleware);

// Rotas de categorias
router.get('/', listCategories);
router.get('/grouped', getCategoriesGrouped);
router.post('/', createCategory);
router.get('/:id', getCategory);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

export default router;
