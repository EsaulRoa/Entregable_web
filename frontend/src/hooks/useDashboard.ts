import { useState, useEffect } from 'react';
import api from '../services/api';

interface Product {
  id: number;
  nombre: string;
  precio: number;
  stock_actual: number;
  stock_minimo: number;
  fecha_vencimiento?: string;
  categoria: string;
  descripcion?: string;
}

interface Sale {
  id: number;
  total: number;
  fecha: string;
  sale_items: Array<{
    cantidad: number;
    product?: { nombre: string };
  }>;
}

/**
 * Hook para manejar la lógica de datos y estadísticas del Dashboard.
 * Centraliza el cálculo de métricas de inventario, alertas de vencimiento y análisis de ventas.
 */
export const useDashboard = () => {
  const [criticalStock, setCriticalStock] = useState<Product | null>(null);
  const [criticalExpiration, setCriticalExpiration] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalProducts: 0,
    lowStockCount: 0,
    expiringSoonCount: 0,
    expiredCount: 0,
    todaySalesCount: 0,
    todaySalesTotal: 0
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  /**
   * Carga inicial de datos desde la API y cálculo de métricas en tiempo real.
   */
  const loadDashboardData = async () => {
    try {
      // 1. Alertas de stock bajo
      const alertsRes = await api.get('/products/alerts');
      const lowStockProducts: Product[] = alertsRes.data;
      
      // PRIORIZACIÓN: El que tiene menos stock absoluto
      const mostCriticalStock = [...lowStockProducts].sort((a, b) => a.stock_actual - b.stock_actual)[0] || null;
      setCriticalStock(mostCriticalStock);

      // 2. Productos totales
      const productsRes = await api.get('/products');
      const products: Product[] = productsRes.data;
      setAllProducts(products);

      // 3. Ventas totales para análisis
      const salesRes = await api.get('/sales');
      const sales: Sale[] = salesRes.data;

      // 4. Productos próximos a vencer (30 días) y ya vencidos
      const now = new Date();
      now.setHours(0, 0, 0, 0);

      const nextMonth = new Date();
      nextMonth.setDate(now.getDate() + 30);
      nextMonth.setHours(23, 59, 59, 999);

      const allExpiring = products.filter(p => {
        if (!p.fecha_vencimiento) return false;
        // Normalizar fecha de vencimiento (YYYY-MM-DD) para comparar solo fechas
        const [year, month, day] = p.fecha_vencimiento.split('-').map(Number);
        const expDate = new Date(year, month - 1, day);
        return expDate <= nextMonth;
      });

      // PRIORIZACIÓN: El que vence más pronto (incluye vencidos)
      const mostCriticalExp = [...allExpiring].sort((a, b) => {
        const dateA = new Date(a.fecha_vencimiento!).getTime();
        const dateB = new Date(b.fecha_vencimiento!).getTime();
        return dateA - dateB;
      })[0] || null;
      setCriticalExpiration(mostCriticalExp);

      const expiredCount = allExpiring.filter(p => {
        const [year, month, day] = p.fecha_vencimiento!.split('-').map(Number);
        return new Date(year, month - 1, day) < now;
      }).length;

      // 5. Estadísticas de Ventas de Hoy
      const todaySales = sales.filter(s => {
        const saleDate = new Date(s.fecha);
        return saleDate.toLocaleDateString('es-PE') === now.toLocaleDateString('es-PE');
      });
      
      setStats({
        totalProducts: products.length,
        lowStockCount: lowStockProducts.length,
        expiringSoonCount: allExpiring.length,
        expiredCount,
        todaySalesCount: todaySales.length,
        todaySalesTotal: todaySales.reduce((acc, s) => acc + Number(s.total), 0)
      });

      // 6. Gráfico de Crecimiento Diario (últimos 7 días)
      const last7DaysLabels = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        last7DaysLabels.push(d.toLocaleDateString('es-PE', { day: 'numeric', month: 'short' }));
      }
      
      const groupedByDay = sales.reduce((acc: any, sale) => {
        const saleDay = new Date(sale.fecha).toLocaleDateString('es-PE', { day: 'numeric', month: 'short' });
        acc[saleDay] = (acc[saleDay] || 0) + Number(sale.total);
        return acc;
      }, {});
      
      setSalesData(last7DaysLabels.map(label => ({
        name: label,
        total: Math.round((groupedByDay[label] || 0) * 100) / 100
      })));

      // 7. Cálculo de Medicamentos Más Vendidos (Top 5)
      const productCounts: any = {};
      sales.forEach(sale => {
        sale.sale_items.forEach(item => {
          const name = item.product?.nombre || 'Desconocido';
          productCounts[name] = (productCounts[name] || 0) + item.cantidad;
        });
      });

      const sortedTop = Object.entries(productCounts)
        .map(([name, qty]) => ({ name, qty: qty as number }))
        .sort((a, b) => b.qty - a.qty)
        .slice(0, 5);
      
      setTopProducts(sortedTop);

    } catch (err) {
      console.error('Error al cargar datos del dashboard:', err);
    }
  };

  /**
   * Prepara los datos para el gráfico de barras de distribución de stock.
   */
  const stockChartData = [...allProducts]
    .sort((a, b) => b.stock_actual - a.stock_actual)
    .slice(0, 5)
    .map(p => ({
      name: p.nombre.substring(0, 15),
      stock: p.stock_actual
    }));

  return {
    criticalStock,
    criticalExpiration,
    stats,
    stockChartData,
    salesData,
    topProducts
  };
};
