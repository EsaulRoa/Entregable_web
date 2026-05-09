import { reportService } from '../services/reportService';
import { useSalesHistory } from '../hooks/useSalesHistory';
import '../styles/SalesHistory.css';

/**
 * Página de Historial de Ventas.
 * Muestra un registro detallado de todas las transacciones realizadas.
 */
const SalesHistory = () => {
  const { 
    sales, 
    loading, 
    searchTerm, 
    setSearchTerm, 
    activeFilter,
    clearFilter
  } = useSalesHistory();

  if (loading) return <div className="loading-history">Cargando historial...</div>;

  return (
    <div className="history-container">
      <div className="history-header">
        <div className="title-section">
          <h1>Historial de Ventas</h1>
          <p>Registro de transacciones de la botica</p>
        </div>
        <div className="search-history">
          <input 
            type="text" 
            placeholder="🔍 Buscar por N° de Venta o Fecha..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input-history"
          />
          {activeFilter === 'today' && (
            <div className="active-filter-badge">
              Ventas de Hoy
              <button className="clear-filter-btn" onClick={clearFilter}>✕</button>
            </div>
          )}
        </div>
      </div>

      <div className="history-table-wrapper">
        <table className="history-table">
          <thead>
            <tr>
              <th>N° Venta</th>
              <th>Fecha y Hora</th>
              <th>Productos</th>
              <th>Total</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {sales.map(sale => (
              <tr key={sale.id} className="history-row">
                <td className="sale-id">#00{sale.id}</td>
                <td className="sale-date">
                  {new Date(sale.fecha).toLocaleString('es-PE', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </td>
                <td className="sale-items-cell">
                  <div className="items-summary">
                    {sale.sale_items.map(item => (
                      <span key={item.id} className="item-tag">
                        {item.cantidad}x {item.product?.nombre || 'Producto'}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="sale-total">S/ {Number(sale.total).toFixed(2)}</td>
                <td className="sale-actions">
                  <button 
                    className="btn-print-history" 
                    onClick={() => reportService.generateSaleTicket(sale)}
                    title="Imprimir Ticket"
                  >
                    🖨️
                  </button>
                </td>
              </tr>
            ))}
            {sales.length === 0 && (
              <tr>
                <td colSpan={5} className="no-data">No se encontraron registros de ventas.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SalesHistory;
