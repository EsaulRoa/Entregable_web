import { Request, Response } from 'express';
import { Op } from 'sequelize';
import Product from '../models/Product.js';

/**
 * Obtiene la lista completa de productos.
 */
export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener productos', error });
  }
};

/**
 * Obtiene solo los productos que están por debajo de su stock mínimo.
 */
export const getAlerts = async (req: Request, res: Response) => {
  try {
    const alerts = await Product.findAll({
      where: {
        stock_actual: {
          [Op.lte]: Product.sequelize!.col('stock_minimo')
        }
      }
    });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener alertas', error });
  }
};

/**
 * Crea un nuevo producto en el inventario.
 */
export const createProduct = async (req: Request, res: Response) => {
  try {
    const data = { ...req.body };
    if (req.file) {
      data.imagen = `/uploads/${req.file.filename}`;
    }
    const product = await Product.create(data);
    res.status(201).json({ id: product.id, message: 'Producto creado' });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear producto', error });
  }
};

/**
 * Actualiza un producto completo mediante su ID.
 */
export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const product = await Product.findByPk(Number(id));
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    
    const data = { ...req.body };
    if (req.file) {
      data.imagen = `/uploads/${req.file.filename}`;
    }
    
    await product.update(data);
    res.json({ message: 'Producto actualizado con éxito' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar producto', error });
  }
};

/**
 * Elimina un producto de la base de datos.
 */
export const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const product = await Product.findByPk(Number(id));
    if (!product) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }
    await product.destroy();
    res.json({ message: 'Producto eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar producto', error });
  }
};
