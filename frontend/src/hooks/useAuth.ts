import { useState } from 'react';
import api from '../services/api';

/**
 * Hook para manejar la lógica de autenticación (Login).
 * @param onLoginSuccess Función callback que se ejecuta tras un login exitoso.
 */
export const useAuth = (onLoginSuccess: (token: string, user: any) => void) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Maneja el proceso de inicio de sesión contra la API.
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Petición al endpoint de login del backend
      const response = await api.post('/auth/login', { username, password });
      const { token, user } = response.data;

      // Notificar al componente superior (App) para persistir la sesión
      onLoginSuccess(token, user);
    } catch (err: any) {
      // Manejo de errores simplificado para la UI
      setError(err.response?.data?.message || 'Error al iniciar sesión. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return {
    username,
    setUsername,
    password,
    setPassword,
    error,
    loading,
    handleLogin
  };
};
