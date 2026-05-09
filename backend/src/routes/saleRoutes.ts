import { Router } from 'express';
import { createSale, getSales } from '../controllers/saleController.js';

import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';

const router = Router();

// Ver historial de ventas: ADMIN y VENDEDOR
router.get('/', authenticateToken, authorizeRoles('admin', 'vendedor'), getSales);

// Crear venta (POS): ADMIN y VENDEDOR
router.post('/', authenticateToken, authorizeRoles('admin', 'vendedor'), createSale);

export default router;
