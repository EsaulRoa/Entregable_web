import { useProducts } from '../hooks/useProducts';
import '../styles/Products.css';

/**
 * Página de Gestión de Productos.
 * Refactorizada para usar el hook useProducts y soportar filtros inteligentes desde el Dashboard.
 */
const Products = () => {
  const {
    products,
    categories,
    showModal,
    editingProduct,
    formData,
    searchTerm,
    selectedCategory,
    setSearchTerm,
    setSelectedCategory,
    setFormData,
    selectedFile,
    setSelectedFile,
    handleOpenModal,
    closeModal,
    handleSubmit,
    handleDelete,
    loading,
    activeFilter,
    clearFilters
  } = useProducts();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  if (loading) return <div className="loading">Cargando inventario...</div>;

  return (
    <div className="products-container">
      <div className="action-bar">
        <div className="filters-bar">
          <div className="search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Buscar medicamento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="category-select"
          >
            <option value="">Todas las categorías</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Indicador de Filtro Externo (Dashboard) */}
          {activeFilter && (
            <div className="active-filter-tag">
              Mostrando: <strong>{activeFilter === 'low-stock' ? 'Stock Bajo' : 'Vencimientos'}</strong>
              <button className="clear-filter" onClick={clearFilters} title="Quitar filtro">✕</button>
            </div>
          )}
        </div>
        <button className="btn-primary" onClick={() => handleOpenModal()}>
          + Agregar Nuevo Producto
        </button>
      </div>

      <div className="table-card">
        <table className="products-table">
          <thead>
            <tr>
              <th>Imagen</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const isLowStock = product.stock_actual <= product.stock_minimo;
              const isOut = product.stock_actual === 0;

              return (
                <tr key={product.id}>
                  <td>
                    <div className="product-img-table">
                      {product.imagen ? (
                        <img src={product.imagen} alt={product.nombre} />
                      ) : (
                        <div className="no-img-placeholder">💊</div>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className="product-info">
                      <span className="p-name">{product.nombre}</span>
                      <span className="p-desc">{product.descripcion}</span>
                    </div>
                  </td>
                  <td><span className="badge-category">{product.categoria || 'Sin cat.'}</span></td>
                  <td className="p-price">S/ {Number(product.precio).toFixed(2)}</td>
                  <td>
                    <span className={`stock-badge ${isOut ? 'out' : isLowStock ? 'low' : 'ok'}`}>
                      {product.stock_actual} unidades
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button className="btn-edit" onClick={() => handleOpenModal(product)} title="Editar">✏️</button>
                      <button className="btn-delete" onClick={() => handleDelete(product.id)} title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td colSpan={5} className="no-results">No se encontraron productos con los criterios seleccionados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Formulario */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingProduct ? 'Editar Producto' : 'Nuevo Producto'}</h2>
              <button className="btn-close-modal" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Nombre del Medicamento</label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej. Paracetamol 500mg"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Categoría</label>
                  <input
                    type="text"
                    value={formData.categoria}
                    onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                    placeholder="Ej. Analgésicos"
                  />
                </div>
                <div className="form-group">
                  <label>Precio de Venta (S/)</label>
                  <input
                    type="number"
                    step="0.10"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: parseFloat(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Stock Inicial</label>
                  <input
                    type="number"
                    value={formData.stock_actual}
                    onChange={(e) => setFormData({ ...formData, stock_actual: parseInt(e.target.value) })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Alerta Stock Mínimo</label>
                  <input
                    type="number"
                    value={formData.stock_minimo}
                    onChange={(e) => setFormData({ ...formData, stock_minimo: parseInt(e.target.value) })}
                  />
                </div>
                <div className="form-group">
                  <label>Fecha de Vencimiento</label>
                  <input
                    type="date"
                    value={formData.fecha_vencimiento}
                    onChange={(e) => setFormData({ ...formData, fecha_vencimiento: e.target.value })}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Imagen del Producto</label>
                  <div className="image-upload-wrapper">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="file-input"
                    />
                    {editingProduct?.imagen && !selectedFile && (
                      <div className="current-image-preview">
                        <span>Imagen actual:</span>
                        <img src={editingProduct.imagen} alt="Vista previa" />
                      </div>
                    )}
                    {selectedFile && (
                      <div className="new-image-preview">
                        <span>Nueva imagen:</span>
                        <img src={URL.createObjectURL(selectedFile)} alt="Nueva vista previa" />
                      </div>
                    )}
                  </div>
                </div>
                <div className="form-group full-width">
                  <label>Descripción / Observaciones</label>
                  <textarea
                    value={formData.descripcion}
                    onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                    placeholder="Detalles adicionales del producto..."
                  ></textarea>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-cancel" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-save">
                  {editingProduct ? 'Actualizar Producto' : 'Registrar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
