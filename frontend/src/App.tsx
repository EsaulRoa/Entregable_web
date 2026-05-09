import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Sales from './pages/Sales';
import SalesHistory from './pages/SalesHistory';
import Users from './pages/Users';
import Login from './pages/Login';
import './styles/App.css';

import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  History,
  Users as UsersIcon,
  LogOut,
  Calendar,
  ChevronLeft,
  Menu,
  ClipboardList
} from 'lucide-react';

import { ProtectedRoute } from './components/ProtectedRoute';
import { ROUTE_PERMISSIONS } from './config/roles';

// Componente auxiliar para mostrar el título de la página actual en el Header
const PageTitle = () => {
  const location = useLocation();

  const pageConfig: { [key: string]: { title: string, icon: any } } = {
    '/': { title: 'Panel de Control', icon: LayoutDashboard },
    '/products': { title: 'Gestión de Productos', icon: Package },
    '/sales': { title: 'Punto de Venta', icon: ShoppingCart },
    '/history': { title: 'Historial de Ventas', icon: ClipboardList },
    '/users': { title: 'Gestión de Personal', icon: UsersIcon }
  };

  const current = pageConfig[location.pathname] || { title: 'Nova Salud', icon: Package };
  const Icon = current.icon;

  return (
    <div className="header-title-wrapper">
      <Icon size={24} className="header-icon" />
      <h1 className="header-title">{current.title}</h1>
    </div>
  );
};

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [user, setUser] = useState<any>(null);
  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    return saved === 'true';
  });

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const handleLoginSuccess = (newToken: string, newUser: any) => {
    setToken(newToken);
    setUser(newToken ? newUser : null);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const toggleSidebar = () => setIsCollapsed(!isCollapsed);

  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Función para verificar si el usuario tiene acceso a una ruta
  const hasAccess = (path: string) => {
    if (!user || !user.rol) return false;
    return ROUTE_PERMISSIONS[path]?.includes(user.rol);
  };

  return (
    <Router>
      <div className={`layout-container ${isCollapsed ? 'collapsed' : ''}`}>
        {/* Navegación Lateral */}
        <aside className="sidebar">
          <button className="toggle-btn" onClick={toggleSidebar}>
            {isCollapsed ? <Menu size={20} /> : <ChevronLeft size={20} />}
          </button>

          <div className="sidebar-brand">
            <img src="/download.jpg" alt="Nova Salud Logo" className="logo-img" />
            <div className="brand-text">
              <h3>Nova Salud</h3>
              <p>Botica & Salud</p>
            </div>
          </div>

          <nav className="sidebar-nav">
            {hasAccess('/') && (
              <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Dashboard">
                <LayoutDashboard size={20} className="icon" />
                <span className="nav-label">Dashboard</span>
              </NavLink>
            )}
            {hasAccess('/products') && (
              <NavLink to="/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Productos">
                <Package size={20} className="icon" />
                <span className="nav-label">Productos</span>
              </NavLink>
            )}
            {hasAccess('/sales') && (
              <NavLink to="/sales" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Ventas">
                <ShoppingCart size={20} className="icon" />
                <span className="nav-label">Ventas</span>
              </NavLink>
            )}
            {hasAccess('/history') && (
              <NavLink to="/history" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Historial">
                <History size={20} className="icon" />
                <span className="nav-label">Historial</span>
              </NavLink>
            )}
            {hasAccess('/users') && (
              <NavLink to="/users" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title="Personal">
                <UsersIcon size={20} className="icon" />
                <span className="nav-label">Personal</span>
              </NavLink>
            )}
          </nav>

          <div className="sidebar-footer">
            <div className="user-profile">
              <div className="avatar">
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <p className="username">{user?.username}</p>
                <p className="user-role">{user?.rol}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="logout-btn" title="Cerrar Sesión">
              <LogOut size={18} /> <span className="logout-text">Cerrar Sesión</span>
            </button>
          </div>
        </aside>

        {/* Contenido Principal */}
        <div className="main-wrapper">
          <header className="top-header">
            <PageTitle />
            <div className="header-right">
              <Calendar size={18} className="calendar-icon" />
              <span className="date">
                {new Date().toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </header>

          <main className="main-content">
            <Routes>
              <Route path="/" element={
                <ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/']}>
                  <Dashboard />
                </ProtectedRoute>
              } />
              <Route path="/products" element={
                <ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/products']}>
                  <Products />
                </ProtectedRoute>
              } />
              <Route path="/sales" element={
                <ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/sales']}>
                  <Sales />
                </ProtectedRoute>
              } />
              <Route path="/history" element={
                <ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/history']}>
                  <SalesHistory />
                </ProtectedRoute>
              } />
              <Route path="/users" element={
                <ProtectedRoute allowedRoles={ROUTE_PERMISSIONS['/users']}>
                  <Users />
                </ProtectedRoute>
              } />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
