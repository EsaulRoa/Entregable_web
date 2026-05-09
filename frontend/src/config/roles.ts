/**
 * Definición de los roles disponibles en el sistema.
 */
export const ROLES = {
  ADMIN: 'admin',
  VENDEDOR: 'vendedor',
  CONSULTOR: 'consultor'
};

/**
 * Mapeo de rutas a roles permitidos.
 * Si una ruta no está aquí, asumimos que es pública o solo para ADMIN (por seguridad).
 */
export const ROUTE_PERMISSIONS: { [path: string]: string[] } = {
  '/': [ROLES.ADMIN], // Dashboard
  '/products': [ROLES.ADMIN, ROLES.CONSULTOR], // Solo Admin y Consultor
  '/sales': [ROLES.ADMIN, ROLES.VENDEDOR], // POS
  '/history': [ROLES.ADMIN, ROLES.VENDEDOR], // Historial de ventas (Ahora permitido para Vendedor)
  '/users': [ROLES.ADMIN] // Gestión de personal
};

/**
 * Define a qué ruta debe ser redirigido un usuario al iniciar sesión
 * según su rol.
 */
export const ROLE_DEFAULT_REDIRECTS: { [role: string]: string } = {
  [ROLES.ADMIN]: '/',
  [ROLES.VENDEDOR]: '/sales',
  [ROLES.CONSULTOR]: '/products'
};
