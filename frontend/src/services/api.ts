import axios from 'axios';

/**
 * Configuración centralizada de Axios para las peticiones a la API.
 * Se define la URL base del backend para evitar repetirla en cada componente.
 */
const api = axios.create({
  baseURL: 'http://localhost:3000/api',
});

/**
 * Interceptor para incluir el token JWT en las cabeceras de todas las peticiones.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
