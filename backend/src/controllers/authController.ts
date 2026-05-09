import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_para_desarrollo';

/**
 * Gestiona el inicio de sesión de los usuarios.
 * Verifica el nombre de usuario y la contraseña (encriptada con bcrypt).
 * Devuelve un token JWT válido para sesiones protegidas.
 */
export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;

  // Validación básica de entrada
  if (!username || !password) {
    return res.status(400).json({ message: 'Usuario y contraseña son requeridos' });
  }

  try {
    // 1. Buscar usuario por nombre de usuario
    const user = await User.findOne({ where: { username } });

    if (!user) {
      return res.status(401).json({ message: 'Usuario no encontrado' });
    }

    // 2. Comparar la contraseña enviada con la guardada (hash)
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Contraseña incorrecta' });
    }

    // 3. Crear el Token JWT (expira en 8 horas)
    const token = jwt.sign(
      { id: user.id, username: user.username, rol: user.rol },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    // 4. Responder con el token y los datos básicos del usuario
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        rol: user.rol
      }
    });
  } catch (error: any) {
    console.error("ERROR EN LOGIN:", error);
    res.status(500).json({
      message: 'Error en el servidor durante el inicio de sesión',
      details: error.message
    });
  }
};
