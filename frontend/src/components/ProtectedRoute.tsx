import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { ROLE_DEFAULT_REDIRECTS } from '../config/roles';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const userStr = localStorage.getItem('user');
  const location = useLocation();

  if (!userStr) {
    // Si no está logueado, enviar a la página de login (la raíz para App.tsx maneja esto, 
    // pero aquí evitamos renderizar el children)
    return <Navigate to="/" replace />;
  }

  try {
    const user = JSON.parse(userStr);

    if (!user.rol) {
      return <Navigate to="/" replace />;
    }

    // Verificar si el rol del usuario está permitido en esta ruta
    if (!allowedRoles.includes(user.rol)) {
      // Si no tiene acceso, enviarlo a su página de inicio por defecto según su rol
      const redirectPath = ROLE_DEFAULT_REDIRECTS[user.rol] || '/';

      // Para evitar redirecciones infinitas, si la ruta por defecto es a la que está 
      // intentando acceder (raro, pero posible error de config), mostramos mensaje simple
      if (location.pathname === redirectPath) {
        return <div>Acceso no autorizado a esta sección.</div>;
      }

      return <Navigate to={redirectPath} replace />;
    }

    // Si tiene permiso, renderizar la ruta normalmente
    return <>{children}</>;
  } catch (err) {
    // Si falla el parseo del usuario, forzar logout 
    return <Navigate to="/" replace />;
  }
};
