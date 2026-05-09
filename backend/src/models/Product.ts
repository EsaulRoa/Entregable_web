import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import sequelize from '../config/db.js';

class Product extends Model<InferAttributes<Product>, InferCreationAttributes<Product>> {
  declare id: CreationOptional<number>;
  declare nombre: string;
  declare descripcion: CreationOptional<string>;
  declare precio: number;
  declare stock_actual: number;
  declare stock_minimo: CreationOptional<number>;
  declare categoria: CreationOptional<string>;
  declare fecha_vencimiento: CreationOptional<string>;
  declare imagen: CreationOptional<string>;
}

Product.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  descripcion: { type: DataTypes.TEXT },
  precio: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  stock_actual: { type: DataTypes.INTEGER, allowNull: false },
  stock_minimo: { type: DataTypes.INTEGER, defaultValue: 5 },
  categoria: { type: DataTypes.STRING },
  fecha_vencimiento: { type: DataTypes.DATEONLY },
  imagen: { type: DataTypes.STRING }
}, {
  sequelize,
  modelName: 'product'
});

export default Product;
