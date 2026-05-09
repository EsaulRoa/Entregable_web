import { DataTypes, Model } from 'sequelize';
import sequelize from '../config/db.js';
import User from './User.js';

class Sale extends Model {
  public id!: number;
  public fecha!: Date;
  public total!: number;
  public id_usuario!: number;
}

Sale.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  fecha: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  id_usuario: { type: DataTypes.INTEGER, references: { model: User, key: 'id' } }
}, {
  sequelize,
  modelName: 'sale'
});

// Relación Sale -> User
Sale.belongsTo(User, { foreignKey: 'id_usuario' });
User.hasMany(Sale, { foreignKey: 'id_usuario' });

export default Sale;
