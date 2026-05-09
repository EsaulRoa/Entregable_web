import { Router } from 'express';
import { createUser, getUsers, updateUser, deleteUser } from '../controllers/userController.js';

import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';

const router = Router();

/**
 * Rutas para la gestión de usuarios/personal.
 * Solo el Administrador puede gestionar al personal.
 */
// Aplicar middlewares a todas las rutas de este router
router.use(authenticateToken);
router.use(authorizeRoles('admin'));

router.post('/', createUser);
router.get('/', getUsers);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
