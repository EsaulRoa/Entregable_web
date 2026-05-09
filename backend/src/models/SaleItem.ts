import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db.js';
import Sale from './Sale.js';
import Product from './Product.js';

class SaleItem extends Model {
  public id!: number;
  public id_venta!: number;
  public id_producto!: number;
  public cantidad!: number;
  public precio_unitario!: number;
}

SaleItem.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  id_venta: { type: DataTypes.INTEGER, references: { model: Sale, key: 'id' } },
  id_producto: { type: DataTypes.INTEGER, references: { model: Product, key: 'id' } },
  cantidad: { type: DataTypes.INTEGER, allowNull: false },
  precio_unitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
}, {
  sequelize,
  modelName: 'sale_item'
});

// Relaciones
Sale.hasMany(SaleItem, { foreignKey: 'id_venta' });
SaleItem.belongsTo(Sale, { foreignKey: 'id_venta' });

Product.hasMany(SaleItem, { foreignKey: 'id_producto' });
SaleItem.belongsTo(Product, { foreignKey: 'id_producto' });

export default SaleItem;
