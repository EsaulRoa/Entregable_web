import { useState, useEffect } from 'react';
import api from '../services/api';

export interface Product {
  id: number;
  nombre: string;
  precio: number;
  stock_actual: number;
  categoria?: string;
  imagen?: string;
}

export interface CartItem extends Product {
  cantidad: number;
  totalItem: number;
}

/**
 * Hook personalizado para manejar la lógica del Punto de Venta (POS).
 * Adaptado para incluir categorías, cálculo de vuelto e IGV.
 */
export const useSales = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('TODO');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagoRecibido, setPagoRecibido] = useState<number | ''>('');

  // Selectores del comprobante y pago
  const [comprobante, setComprobante] = useState('BOLETA');
  const [condicionPago, setCondicionPago] = useState('CONTADO');
  const [metodoPago, setMetodoPago] = useState('EFECTIVO');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      // Asegurarse de que el precio sea numérico para los cálculos
      const formattedProducts = res.data.map((p: any) => ({
        ...p,
        precio: Number(p.precio)
      }));
      setProducts(formattedProducts);
    } catch (err) {
      console.error("Error cargando productos", err);
    }
  };

  // Extraer categorías únicas para el filtro
  const categories = ['TODO', ...Array.from(new Set(products.map(p => p.categoria || 'OTROS')))];

  const addToCart = (product: Product) => {
    if (product.stock_actual <= 0) return alert("Producto sin stock");

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.cantidad >= product.stock_actual) {
          alert("No puedes vender más del stock disponible");
          return prev;
        }
        return prev.map(item =>
          item.id === product.id ? { 
            ...item, 
            cantidad: item.cantidad + 1,
            totalItem: (item.cantidad + 1) * item.precio 
          } : item
        );
      }
      return [...prev, { ...product, cantidad: 1, totalItem: product.precio }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: number, newQty: number) => {
    if (newQty < 1) return;
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const product = products.find(p => p.id === id);
        if (product && newQty <= product.stock_actual) {
          return { ...item, cantidad: newQty, totalItem: newQty * item.precio };
        } else {
           alert("Stock insuficiente");
        }
      }
      return item;
    }));
  };

  // Cálculos financieros
  const total = cart.reduce((acc, item) => acc + item.totalItem, 0);
  const subtotal = total / 1.18; // Calculando subtotal asumiendo IGV del 18% incluido en precio
  const igv = total - subtotal;
  const vuelto = typeof pagoRecibido === 'number' ? pagoRecibido - total : 0;

  // Sincronizar pagoRecibido con el total automáticamente
  useEffect(() => {
    if (total > 0) {
      setPagoRecibido(total);
    } else {
      setPagoRecibido('');
    }
  }, [total]);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const userStr = localStorage.getItem('user');
      const user = userStr ? JSON.parse(userStr) : { id: 1 };

      const saleData = {
        total,
        id_usuario: user.id,
        items: cart.map(item => ({
          id_producto: item.id,
          cantidad: item.cantidad,
          precio_unitario: item.precio
        }))
      };
      
      const response = await api.post('/sales', saleData);
      setCart([]);
      setPagoRecibido('');
      fetchProducts();
      return response.data;
    } catch (err) {
      alert("Error al procesar la venta");
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Filtrado compuesto: Por nombre y por categoría
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    const productCategory = p.categoria || 'OTROS';
    const matchesCategory = selectedCategory === 'TODO' || productCategory === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return {
    products,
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
  };
};
