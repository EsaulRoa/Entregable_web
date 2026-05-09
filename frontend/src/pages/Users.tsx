import { useUsers } from '../hooks/useUsers';
import '../styles/Users.css';

/**
 * Página de Gestión de Usuarios / Personal.
 * Permite administrar las cuentas de acceso al sistema Nova Salud.
 */
const Users = () => {
  const {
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
  } = useUsers();

  if (loading) return <div className="loading-users">Cargando personal...</div>;

  return (
    <div className="users-page">
      <div className="users-header">
        <div className="header-info">
          <h1>Gestión de Personal</h1>
          <p>Administra las cuentas y roles de los empleados</p>
        </div>
        <button className="add-user-btn" onClick={() => handleOpenModal()}>
          + Nuevo Usuario
        </button>
      </div>

      <div className="users-grid">
        <table className="users-table">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rol</th>
              <th>Fecha Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>
                  <div className="user-profile">
                    <div className="user-avatar">{user.username.charAt(0).toUpperCase()}</div>
                    <span className="user-name">{user.username}</span>
                  </div>
                </td>
                <td>
                  <span className={`role-badge ${user.rol}`}>
                    {user.rol === 'admin' ? 'Administrador' : user.rol === 'consultor' ? 'Consultor' : 'Vendedor'}
                  </span>
                </td>
                <td>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</td>
                <td>
                  <div className="user-actions">
                    <button className="btn-edit" onClick={() => handleOpenModal(user)}>✏️</button>
                    <button className="btn-delete" onClick={() => handleDelete(user.id)}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-card">
            <h2>{editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nombre de Usuario</label>
                <input 
                  type="text" 
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>{editingUser ? 'Nueva Contraseña (opcional)' : 'Contraseña'}</label>
                <input 
                  type="password" 
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  required={!editingUser}
                />
              </div>
              <div className="form-group">
                <label>Rol en el Sistema</label>
                <select 
                  value={formData.rol}
                  onChange={(e) => setFormData({...formData, rol: e.target.value as 'admin' | 'vendedor' | 'consultor'})}
                >
                  <option value="vendedor">Vendedor / Farmacéutico</option>
                  <option value="consultor">Consultor / Auditor</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setShowModal(false)}>Cancelar</button>
                <button type="submit" className="btn-save">Guardar Personal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
