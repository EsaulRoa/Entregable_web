import { Response } from 'express';
import sequelize from '../config/db.js';
import Sale from '../models/Sale.js';
import SaleItem from '../models/SaleItem.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { AuthRequest } from '../middlewares/authMiddleware.js';

/**
 * Registra una nueva venta.
 * Utiliza una transacción de Sequelize para asegurar que la venta se guarde 
 * y el stock se actualice de forma atómica (o todo o nada).
 */
export const createSale = async (req: AuthRequest, res: Response) => {
  const { total, items } = req.body;
  const id_usuario = req.user?.id;

  if (!id_usuario) {
    return res.status(401).json({ message: 'Usuario no identificado' });
  }

  const transaction = await sequelize.transaction();
  try {
    // 1. Crear la cabecera de la venta
    const sale = await Sale.create({ total, id_usuario }, { transaction });

    // 2. Iterar sobre los productos vendidos para guardarlos y descontar stock
    for (const item of items) {
      await SaleItem.create({
        id_venta: sale.id,
        id_producto: item.id_producto,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario
      }, { transaction });

      // Buscar el producto y restar la cantidad vendida
      const product = await Product.findByPk(item.id_producto, { transaction });
      if (product) {
        await product.update({
          stock_actual: product.stock_actual - item.cantidad
        }, { transaction });
      }
    }

    // Confirmar cambios
    await transaction.commit();

    // Obtener la venta completa con sus ítems para el ticket en el frontend
    const fullSale = await Sale.findByPk(sale.id, {
      include: [
        {
          model: SaleItem,
          include: [Product]
        },
        {
          model: User,
          attributes: ['username']
        }
      ]
    });

    res.status(201).json(fullSale);
  } catch (error) {
    // En caso de error, deshacer todos los cambios de esta transacción
    if (transaction) await transaction.rollback();
    res.status(500).json({ message: 'Error al registrar la venta', error });
  }
};

/**
 * Obtiene el historial de todas las ventas realizadas, ordenadas por fecha reciente.
 */
export const getSales = async (req: AuthRequest, res: Response) => {
  try {
    const sales = await Sale.findAll({
      order: [['fecha', 'DESC']],
      include: [
        {
          model: SaleItem,
          include: [Product]
        },
        {
          model: User,
          attributes: ['username']
        }
      ]
    });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener ventas', error });
  }
};
