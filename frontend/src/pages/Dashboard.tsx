import { useDashboard } from '../hooks/useDashboard';
import { Link } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area
} from 'recharts';
import { 
  ArrowRight, 
  Package, 
  AlertTriangle, 
  Calendar, 
  TrendingUp, 
  CheckCircle2,
  DollarSign,
  Trophy
} from 'lucide-react';
import '../styles/Dashboard.css';

/**
 * Página principal de administración (Dashboard).
 * Muestra métricas clave, alertas críticas priorizadas, tendencias de venta y productos estrella.
 */
const Dashboard = () => {
  const { 
    criticalStock, 
    criticalExpiration, 
    stats, 
    stockChartData, 
    salesData, 
    topProducts 
  } = useDashboard();

  return (
    <div className="dashboard-container">
      {/* Tarjetas de Estadísticas Superiores */}
      <div className="stats-grid">
        <Link to="/products" className="stat-card-link">
          <div className="stat-card">
            <div className="card-header-icon">
              <Package size={20} className="info-icon" />
              <h3>Productos Totales</h3>
            </div>
            <p className="stat-value">{stats.totalProducts}</p>
            <span className="view-more">Ver Inventario <ArrowRight size={14} /></span>
          </div>
        </Link>

        <Link to="/products?filter=low-stock" className="stat-card-link">
          <div className={`stat-card ${stats.lowStockCount > 0 ? 'danger' : 'success'}`}>
            <div className="card-header-icon">
              <AlertTriangle size={20} />
              <h3>Stock Bajo</h3>
            </div>
            <p className="stat-value">{stats.lowStockCount}</p>
            <span className="view-more">Filtrar Críticos <ArrowRight size={14} /></span>
          </div>
        </Link>

        <Link to="/products?filter=expiring" className="stat-card-link">
          <div className={`stat-card ${stats.expiredCount > 0 ? 'danger' : stats.expiringSoonCount > 0 ? 'warning' : 'success'}`}>
            <div className="card-header-icon">
              <Calendar size={20} />
              <h3>{stats.expiredCount > 0 ? 'Productos Vencidos' : 'Próximos a Vencer'}</h3>
            </div>
            <p className="stat-value">{stats.expiredCount > 0 ? stats.expiredCount : stats.expiringSoonCount}</p>
            <span className="view-more">
              {stats.expiredCount > 0 ? 'Revisar Vencidos' : 'Filtrar Vencimientos'} <ArrowRight size={14} />
            </span>
          </div>
        </Link>

        <Link to="/history?filter=today" className="stat-card-link">
          <div className="stat-card success">
            <div className="card-header-icon">
              <DollarSign size={20} />
              <h3>Ventas de Hoy</h3>
            </div>
            <p className="stat-value">S/ {stats.todaySalesTotal.toFixed(2)}</p>
            <span className="view-more">{stats.todaySalesCount} ventas realizadas <ArrowRight size={14} /></span>
          </div>
        </Link>
      </div>

      <div className="dashboard-grid-2x2">
        
        {/* Fila 1 - Izquierda: Crecimiento de Ventas */}
        <div className="chart-section">
          <div className="chart-header">
            <div className="section-title-icon">
              <TrendingUp size={20} />
              <h3>Crecimiento de Ventas (S/)</h3>
            </div>
            <span className="chart-subtitle">Ingresos diarios de la última semana</span>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer>
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2a9d8f" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#2a9d8f" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} />
                <YAxis axisLine={false} tickLine={false} fontSize={12} tick={{ fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="total" stroke="#2a9d8f" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fila 1 - Derecha: Gestión Crítica (Solo 1 alerta de cada tipo) */}
        <div className="alerts-container-v">
          <div className="alerts-section">
            <div className="section-title-icon">
              <AlertTriangle size={18} className="danger-icon" />
              <h3>Prioridad: Reposición</h3>
            </div>
            {criticalStock ? (
              <div className="alert-item">
                <span className="alert-name">{criticalStock.nombre}</span>
                <span className="alert-stock">Stock Crítico: {criticalStock.stock_actual} / Mín: {criticalStock.stock_minimo}</span>
              </div>
            ) : (
              <div className="no-alerts">
                <CheckCircle2 size={16} /> <span>Inventario al día</span>
              </div>
            )}
            {stats.lowStockCount > 1 && (
              <Link to="/products?filter=low-stock" className="view-all-link">
                Ver otros {stats.lowStockCount - 1} productos críticos <ArrowRight size={12} />
              </Link>
            )}
          </div>

          <div className="alerts-section" style={{ marginTop: '1.5rem' }}>
            <div className="section-title-icon">
              <Calendar size={18} className="warning-icon" />
              <h3>Prioridad: Vencimiento</h3>
            </div>
            {criticalExpiration ? (
              <div className={`alert-item ${new Date(criticalExpiration.fecha_vencimiento!).getTime() < new Date().setHours(0,0,0,0) ? 'danger' : 'warning'}`}>
                <span className="alert-name">{criticalExpiration.nombre}</span>
                <span className="alert-stock">
                  {new Date(criticalExpiration.fecha_vencimiento!).getTime() < new Date().setHours(0,0,0,0) 
                    ? `VENCIDO: ${new Date(criticalExpiration.fecha_vencimiento!).toLocaleDateString()}` 
                    : `Vence Pronto: ${new Date(criticalExpiration.fecha_vencimiento!).toLocaleDateString()}`}
                </span>
              </div>
            ) : (
              <div className="no-alerts">
                <CheckCircle2 size={16} /> <span>Sin vencimientos próximos</span>
              </div>
            )}
            {stats.expiringSoonCount > 1 && (
              <Link to="/products?filter=expiring" className="view-all-link">
                Ver otros {stats.expiringSoonCount - 1} vencimientos <ArrowRight size={12} />
              </Link>
            )}
          </div>
        </div>

        {/* Fila 2 - Izquierda: Distribución de Stock */}
        <div className="chart-section">
          <div className="section-title-icon">
            <Package size={20} />
            <h3>Distribución de Stock (Top 5)</h3>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer>
              <BarChart data={stockChartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={11} />
                <YAxis axisLine={false} tickLine={false} fontSize={11} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="stock" radius={[4, 4, 0, 0]} barSize={40}>
                  {stockChartData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#0077b6' : '#00b4cc'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fila 2 - Derecha: Ranking de Más Vendidos */}
        <div className="chart-section top-sellers-card">
          <div className="section-title-icon">
            <Trophy size={20} className="warning-icon" />
            <h3>Más Vendidos</h3>
          </div>
          {topProducts.length > 0 ? (
            <div className="top-sellers-list">
              {topProducts.map((p, index) => (
                <div key={p.name} className="top-seller-item">
                  <div className="seller-rank">{index + 1}</div>
                  <div className="seller-info">
                    <span className="seller-name">{p.name}</span>
                    <span className="seller-qty">{p.qty} unidades vendidas</span>
                  </div>
                  <div className="seller-bar-bg">
                    <div 
                      className="seller-bar-fill" 
                      style={{ width: `${(p.qty / topProducts[0].qty) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">Sin ventas registradas aún.</p>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
