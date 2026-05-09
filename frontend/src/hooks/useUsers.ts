import { useState, useEffect } from 'react';
import api from '../services/api';

export interface User {
  id: number;
  username: string;
  rol: 'admin' | 'vendedor' | 'consultor';
  createdAt?: string;
}

/**
 * Hook personalizado para gestionar el personal (usuarios) del sistema.
 */
export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rol: 'vendedor' as 'admin' | 'vendedor' | 'consultor'
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (err) {
      console.error("Error al cargar usuarios", err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (user: User | null = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({ username: user.username, password: '', rol: user.rol });
    } else {
      setEditingUser(null);
      setFormData({ username: '', password: '', rol: 'vendedor' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, formData);
      } else {
        await api.post('/users', formData);
      }
      setShowModal(false);
      fetchUsers();
    } catch (err) {
      alert("Error al guardar usuario");
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("¿Estás seguro de eliminar a este usuario?")) {
      try {
        await api.delete(`/users/${id}`);
        fetchUsers();
      } catch (err) {
        alert("Error al eliminar");
      }
    }
  };

  return {
    users,
    loading,
    showModal,
    editingUser,
    formData,
    setFormData,
    setShowModal,
    handleOpenModal,
    handleSubmit,
    handleDelete
  };
};
