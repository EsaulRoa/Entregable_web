import { Router } from 'express';
// Asegurando que todas las funciones necesarias estén importadas correctamente
import { getProducts, getAlerts, createProduct, updateProduct, deleteProduct } from '../controllers/productController.js';
import upload from '../config/multer.js';

import { authenticateToken } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';

const router = Router();

// Lectura de productos: accesible para ADMIN, CONSULTOR y VENDEDOR
router.get('/', authenticateToken, authorizeRoles('admin', 'consultor', 'vendedor'), getProducts);
router.get('/alerts', authenticateToken, authorizeRoles('admin', 'consultor'), getAlerts);

// Modificación de productos: solo accesible para ADMIN y CONSULTOR
router.post('/', authenticateToken, authorizeRoles('admin', 'consultor'), upload.single('imagen'), createProduct);
router.put('/:id', authenticateToken, authorizeRoles('admin', 'consultor'), upload.single('imagen'), updateProduct);
router.delete('/:id', authenticateToken, authorizeRoles('admin', 'consultor'), deleteProduct);

export default router;
