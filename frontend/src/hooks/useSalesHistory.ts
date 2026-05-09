import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';

export interface SaleDetail {
  id: number;
  id_venta: number;
  id_producto: number;
  cantidad: number;
  precio_unitario: number;
  product?: {
    nombre: string;
  };
}

export interface Sale {
  id: number;
  fecha: string;
  total: number;
  id_usuario: number;
  sale_items: SaleDetail[];
}

/**
 * Hook personalizado para gestionar el historial de ventas.
 * Se encarga de la carga, búsqueda y filtrado inteligente de transacciones.
 */
export const useSalesHistory = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [searchParams, setSearchParams] = useSearchParams();
  const filterParam = searchParams.get('filter');

  useEffect(() => {
    fetchSales();
  }, []);

  /**
   * Obtiene la lista completa de ventas desde la API.
   */
  const fetchSales = async () => {
    setLoading(true);
    try {
      const res = await api.get('/sales');
      setSales(res.data);
    } catch (err) {
      console.error("Error al obtener el historial de ventas:", err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Lógica de filtrado combinada (Buscador manual + Parámetro automático del Dashboard)
   */
  const filteredSales = sales.filter(sale => {
    // Filtro por búsqueda manual (ID o Fecha)
    const matchesSearch = sale.id.toString().includes(searchTerm) ||
                          new Date(sale.fecha).toLocaleDateString().includes(searchTerm);

    // Filtro automático por fecha de hoy (Desde el Dashboard)
    if (filterParam === 'today') {
      const today = new Date().toLocaleDateString('es-PE');
      const saleDate = new Date(sale.fecha).toLocaleDateString('es-PE');
      return matchesSearch && saleDate === today;
    }

    return matchesSearch;
  });

  /**
   * Limpia todos los filtros activos y el término de búsqueda.
   */
  const clearFilter = () => {
    setSearchParams({});
    setSearchTerm('');
  };

  return {
    sales: filteredSales,
    loading,
    searchTerm,
    setSearchTerm,
    refreshSales: fetchSales,
    activeFilter: filterParam,
    clearFilter
  };
};
