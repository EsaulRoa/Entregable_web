import { Request, Response } from 'express';
import User from '../models/User.js';

/**
 * Registra un nuevo usuario en el sistema.
 */
export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, password, rol } = req.body;
    const user = await User.create({ username, password, rol });
    res.status(201).json({ id: user.id, username: user.username, message: 'Usuario creado con éxito' });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear usuario', error });
  }
};

/**
 * Obtiene la lista de todos los usuarios (sin incluir contraseñas).
 */
export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ['password'] } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error al obtener usuarios', error });
  }
};

/**
 * Actualiza los datos de un usuario existente.
 */
export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { username, password, rol } = req.body;
    const user = await User.findByPk(Number(id));
    
    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    // Actualizamos solo los campos que vengan en el body
    const updateData: any = { username, rol };
    if (password) updateData.password = password; // El hook del modelo se encarga de re-encriptar

    await user.update(updateData);
    res.json({ message: 'Usuario actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar usuario', error });
  }
};

/**
 * Elimina un usuario del sistema.
 */
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const user = await User.findByPk(Number(id));

    if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });

    await user.destroy();
    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar usuario', error });
  }
};
