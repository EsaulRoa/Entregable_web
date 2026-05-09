import { DataTypes, Model, InferAttributes, InferCreationAttributes, CreationOptional } from 'sequelize';
import sequelize from '../config/db.js';
import bcrypt from 'bcrypt';

/**
 * Modelo de Usuario para la autenticación y gestión de roles.
 * @class User
 */
class User extends Model<InferAttributes<User>, InferCreationAttributes<User>> {
  declare id: CreationOptional<number>;
  declare username: string;
  declare password: string;
  declare rol: CreationOptional<'admin' | 'vendedor' | 'consultor'>;

  /**
   * Compara una contraseña en texto plano con el hash guardado en la base de datos.
   * @param password Contraseña proporcionada por el usuario.
   * @returns Promesa que resuelve a un booleano indicando si coinciden.
   */
  public async comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.password);
  }
}

User.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  username: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  rol: { type: DataTypes.ENUM('admin', 'vendedor', 'consultor'), defaultValue: 'vendedor' }
}, {
  sequelize,
  modelName: 'user',
  hooks: {
    /**
     * Hook que se ejecuta antes de crear un nuevo usuario para encriptar su contraseña.
     */
    beforeCreate: async (user: User) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    /**
     * Hook que se ejecuta antes de actualizar un usuario si la contraseña ha cambiado.
     */
    beforeUpdate: async (user: User) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

export default User;
