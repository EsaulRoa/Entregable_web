import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';

export interface Product {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock_actual: number;
  stock_minimo: number;
  categoria: string;
  fecha_vencimiento?: string;
  imagen?: string;
}

/**
 * Hook personalizado para manejar la lógica de gestión de productos (CRUD y Filtros).
 */
export const useProducts = () => {
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const filterParam = searchParams.get('filter');

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: 0,
    stock_actual: 0,
    stock_minimo: 5,
    categoria: '',
    fecha_vencimiento: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setAllProducts(res.data);
    } catch (err) {
      console.error("Error al cargar productos", err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Obtener lista de categorías únicas
   */
  const categories = Array.from(new Set(allProducts.map(p => p.categoria).filter(Boolean)));

  /**
   * Lógica de Filtrado Combinada
   */
  const filteredProducts = allProducts.filter(product => {
    // 1. Filtro por búsqueda de texto
    const matchesSearch = product.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (product.descripcion && product.descripcion.toLowerCase().includes(searchTerm.toLowerCase()));

    // 2. Filtro por categoría
    const matchesCategory = selectedCategory === '' || product.categoria === selectedCategory;

    // 3. Filtro por parámetro de URL (Dashboard)
    let matchesFilter = true;
    if (filterParam === 'low-stock') {
      matchesFilter = product.stock_actual <= product.stock_minimo;
    } else if (filterParam === 'expiring') {
      const now = new Date();
      now.setHours(0, 0, 0, 0);
      const nextMonth = new Date();
      nextMonth.setDate(now.getDate() + 30);
      nextMonth.setHours(23, 59, 59, 999);

      if (!product.fecha_vencimiento) {
        matchesFilter = false;
      } else {
        const [year, month, day] = product.fecha_vencimiento.split('-').map(Number);
        const expDate = new Date(year, month - 1, day);
        matchesFilter = expDate <= nextMonth;
      }
    }

    return matchesSearch && matchesCategory && matchesFilter;
  });

  const handleOpenModal = (product: Product | null = null) => {
    setSelectedFile(null);
    if (product) {
      setEditingProduct(product);
      setFormData({
        nombre: product.nombre,
        descripcion: product.descripcion,
        precio: product.precio,
        stock_actual: product.stock_actual,
        stock_minimo: product.stock_minimo,
        categoria: product.categoria,
        fecha_vencimiento: product.fecha_vencimiento || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        nombre: '',
        descripcion: '',
        precio: 0,
        stock_actual: 0,
        stock_minimo: 5,
        categoria: '',
        fecha_vencimiento: ''
      });
    }
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Crear FormData para enviar archivos
    const data = new FormData();
    data.append('nombre', formData.nombre);
    data.append('descripcion', formData.descripcion);
    data.append('precio', formData.precio.toString());
    data.append('stock_actual', formData.stock_actual.toString());
    data.append('stock_minimo', formData.stock_minimo.toString());
    data.append('categoria', formData.categoria);
    data.append('fecha_vencimiento', formData.fecha_vencimiento);
    
    if (selectedFile) {
      data.append('imagen', selectedFile);
    }

    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/products', data, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) {
      alert("Error al guardar producto");
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("¿Estás seguro de eliminar este producto?")) {
      try {
        await api.delete(`/products/${id}`);
        fetchProducts();
      } catch (err) {
        alert("Error al eliminar");
      }
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSearchParams({});
  };

  return {
    products: filteredProducts,
    categories,
    selectedCategory,
    setSelectedCategory,
    loading,
    searchTerm,
    setSearchTerm,
    showModal,
    setShowModal,
    formData,
    setFormData,
    editingProduct,
    selectedFile,
    setSelectedFile,
    handleOpenModal,
    closeModal,
    handleSubmit,
    handleDelete,
    activeFilter: filterParam,
    clearFilters
  };
};
