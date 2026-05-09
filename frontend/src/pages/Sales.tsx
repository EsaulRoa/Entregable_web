import { useState } from 'react';
import { useSales } from '../hooks/useSales';
import { reportService } from '../services/reportService';
import {
  ShoppingBag,
  Search,
  FlaskConical,
  User,
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import '../styles/Sales.css';

/**
 * Página de Punto de Venta (POS) - Rediseño Verde
 */
const Sales = () => {
  const {
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    categories,
    cart,
    loading,
    filteredProducts,
    addToCart,
    removeFromCart,
    updateQuantity,
    total,
    subtotal,
    igv,
    pagoRecibido,
    setPagoRecibido,
    vuelto,
    handleCheckout,
    comprobante,
    setComprobante,
    condicionPago,
    setCondicionPago,
    metodoPago,
    setMetodoPago
  } = useSales();

  const [showSuccessPanel, setShowSuccessPanel] = useState(false);
  const [lastSale, setLastSale] = useState<any>(null);

  const onConfirmSale = async () => {
    const newSale = await handleCheckout();
    if (newSale) {
      setLastSale({
        ...newSale,
        pago: pagoRecibido,
        vuelto: vuelto,
        total: total
      });
      setShowSuccessPanel(true);
    }
  };

  const closeSuccessPanel = () => {
    setShowSuccessPanel(false);
    setLastSale(null);
  };

  return (
    <div className="pos-green-wrapper">
      {/* PANEL DE ÉXITO (MODAL) */}
      {showSuccessPanel && (
        <div className="success-overlay">
          <div className="success-panel">
            <div className="success-icon-wrapper">
              <CheckCircle2 size={60} color="#27ae60" />
            </div>
            <h2>¡PAGO CONFIRMADO!</h2>
            <p className="success-msg">La venta se ha registrado exitosamente.</p>

            <div className="success-details">
              <div className="detail-row">
                <span>TOTAL A PAGAR:</span>
                <span className="val-total">S/ {lastSale?.total.toFixed(2)}</span>
              </div>
              <div className="detail-row">
                <span>PAGO RECIBIDO:</span>
                <span>S/ {Number(lastSale?.pago).toFixed(2)}</span>
              </div>
              <div className="detail-row highlight">
                <span>VUELTO:</span>
                <span className="val-vuelto">S/ {Math.max(0, lastSale?.vuelto).toFixed(2)}</span>
              </div>
            </div>

            <div className="success-actions">
              <button className="btn-print-ticket" onClick={() => reportService.generateSaleTicket(lastSale)}>
                IMPRIMIR TICKET
              </button>
              <button className="btn-nueva-venta" onClick={closeSuccessPanel}>
                NUEVA VENTA
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="pos-green-main">
        {/* ... resto del contenido ... */}
        {/* PANEL IZQUIERDO: Catálogo */}
        <div className="pos-green-catalog">

          {/* Barra de Búsqueda y Botón TODO */}
          <div className="search-bar-row">
            <div className="search-input-wrapper">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                placeholder="BUSCAR PRODUCTO..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              className={`btn-todo ${selectedCategory === 'TODO' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('TODO')}
            >
              TODO
            </button>
          </div>

          {/* Carrusel de Categorías */}
          <div className="categories-row">
            {categories.filter(c => c !== 'TODO').map(cat => (
              <button
                key={cat}
                className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid de Productos */}
          <div className="products-grid-green">
            {filteredProducts.map(p => (
              <div key={p.id} className="product-card-green" onClick={() => addToCart(p)}>
                <div className="card-tag">{p.categoria || 'MEDICAMENTOS'}</div>

                <div className="card-icon-center">
                  {p.imagen ? (
                    <img src={p.imagen} alt={p.nombre} className="p-img-pos" />
                  ) : p.categoria === 'CONSULTAS' ? (
                    <User size={40} className="p-icon" />
                  ) : (
                    <FlaskConical size={40} className="p-icon" />
                  )}
                </div>

                <h3 className="p-name">{p.nombre}</h3>

                <div className="card-footer">
                  <div className="stock-info">
                    <span className="stock-label">DISPONIBLE</span>
                    <span className={`stock-value ${p.stock_actual < 5 ? 'critical' : ''}`}>
                      {p.stock_actual} UDS
                    </span>
                  </div>
                  <button className="price-btn">
                    S/ {p.precio.toFixed(2)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PANEL DERECHO: Carrito */}
        <div className="pos-green-cart">
          {/* Cabecera del Carrito */}
          <div className="cart-header-green">
            <div className="cart-title">
              <ShoppingCart size={20} />
              <span>PRODUCTOS</span>
            </div>
            <div className="cart-count-bubble">{cart.length}</div>
          </div>

          {/* Tabla de Productos */}
          <div className="cart-table-container">
            <div className="cart-table-header">
              <span className="col-nombre">NOMBRE</span>
              <span className="col-cant">CANT.</span>
              <span className="col-punit">P. UNIT</span>
              <span className="col-total">TOTAL</span>
            </div>

            <div className="cart-items-list">
              {cart.length === 0 ? (
                <div className="empty-cart-state">
                  <ShoppingBag size={64} className="empty-bag-icon" />
                  <p>SIN PRODUCTOS</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.id} className="cart-item-row">
                    <div className="col-nombre item-name">
                      {item.nombre}
                      <button className="btn-remove" onClick={(e) => { e.stopPropagation(); removeFromCart(item.id); }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="col-cant item-qty">
                      <div className="qty-controls">
                        <button onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, item.cantidad - 1); }}>
                          <Minus size={12} />
                        </button>
                        <span>{item.cantidad}</span>
                        <button onClick={(e) => { e.stopPropagation(); updateQuantity(item.id, item.cantidad + 1); }}>
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="col-punit item-price">S/ {item.precio.toFixed(2)}</div>
                    <div className="col-total item-total">S/ {item.totalItem.toFixed(2)}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Selectores de Comprobante / Pago */}
          <div className="cart-selectors">
            <div className="selector-group">

              <div className="select-wrapper">
                <label className="select-label">COMPROBANTE</label>
                <select
                  className="custom-select-input"
                  value={comprobante}
                  onChange={e => setComprobante(e.target.value)}
                >
                  <option value="BOLETA">🧾 Boleta de Venta</option>
                  <option value="FACTURA">📄 Factura</option>
                  <option value="NOTA_VENTA">📝 Nota de Venta</option>
                  <option value="TICKET">🎫 Ticket</option>
                </select>
              </div>

              <div className="select-wrapper">
                <label className="select-label">CONDICIÓN</label>
                <select
                  className="custom-select-input"
                  value={condicionPago}
                  onChange={e => setCondicionPago(e.target.value)}
                >
                  <option value="CONTADO">✅ Contado</option>
                  <option value="CREDITO">💳 Crédito</option>
                  <option value="CUOTAS">📆 Cuotas</option>
                </select>
              </div>

              <div className="select-wrapper">
                <label className="select-label">MÉTODO DE PAGO</label>
                <select
                  className={`custom-select-input ${metodoPago !== 'EFECTIVO' ? 'select-highlight' : ''}`}
                  value={metodoPago}
                  onChange={e => setMetodoPago(e.target.value)}
                >
                  <option value="EFECTIVO">💵 Efectivo</option>
                  <option value="TARJETA_DEBITO">💳 Tarjeta Débito</option>
                  <option value="TARJETA_CREDITO">💎 Tarjeta Crédito</option>
                  <option value="TRANSFERENCIA">🏦 Transferencia</option>
                  <option value="YAPE">📱 Yape</option>
                  <option value="PLIN">📲 Plin</option>
                </select>
              </div>

            </div>
          </div>

          {/* Panel Inferior: Totales y Pago */}
          <div className="cart-payment-panel">
            <div className="payment-inputs-row">
              <div className="payment-box">
                <label>PAGO RECIBIDO</label>
                <input
                  type="number"
                  min="0"
                  step="0.10"
                  value={pagoRecibido}
                  onChange={(e) => setPagoRecibido(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="0.00"
                />
              </div>
              <div className={`payment-box readonly ${vuelto < 0 ? 'insufficient' : ''}`}>
                <label>{vuelto < 0 ? 'FALTA' : 'VUELTO'}</label>
                <div className="vuelto-value">
                  S/ {Math.abs(vuelto).toFixed(2)}
                </div>
              </div>
            </div>

            <div className="summary-lines">
              <div className="summary-line">
                <span>SUBTOTAL</span>
                <span>S/ {subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-line">
                <span>IGV (18%)</span>
                <span>S/ {igv.toFixed(2)}</span>
              </div>
            </div>

            <div className="grand-total-row">
              <span>TOTAL A PAGAR</span>
              <span className="total-amount">S/ {total.toFixed(2)}</span>
            </div>

            <button
              className="btn-finalizar-operacion"
              disabled={cart.length === 0 || loading || (typeof pagoRecibido === 'number' && pagoRecibido < total)}
              onClick={onConfirmSale}
            >
              FINALIZAR OPERACIÓN
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Sales;
