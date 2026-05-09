import { useAuth } from '../hooks/useAuth';
import '../styles/Login.css';

interface LoginProps {
  onLoginSuccess: (token: string, user: any) => void;
}

/**
 * Página de Login.
 * Ahora utiliza el hook useAuth para separar la lógica de la vista.
 */
const Login = ({ onLoginSuccess }: LoginProps) => {
  const {
    username,
    setUsername,
    password,
    setPassword,
    error,
    loading,
    handleLogin
  } = useAuth(onLoginSuccess);

  return (
    <div className="login-container">
      {/* Sección Izquierda: Información de la Farmacia */}
      <div className="login-info-section">
        <h1 className="login-brand-title">NOVA <span>SALUD</span></h1>
        <p className="login-description">
          Tu farmacia de confianza. Accede a tu portal para gestionar tus recetas, 
          explorar nuestro catálogo de medicamentos y recibir la mejor atención farmacéutica. 
          Cuidamos de ti y de tu familia todos los días.
        </p>
      </div>

      {/* Sección Derecha: Tarjeta de Formulario */}
      <div className="login-card-section">
        <div className="login-card">
          <div className="login-header-box">
            <h2>Iniciar sesión</h2>
          </div>
          
          <p className="login-intro-text">
            Ingresa tus credenciales para acceder a tu cuenta.
          </p>

          <form onSubmit={handleLogin}>
            {error && <div className="error-message">{error}</div>}
            
            <div className="form-group">
              <label htmlFor="username">Usuario</label>
              <input
                id="username"
                type="text"
                className="login-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Ingresa tu usuario"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Contraseña</label>
              <input
                id="password"
                type="password"
                className="login-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Ingresa tu contraseña"
                required
              />
            </div>

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? 'Validando...' : 'Ingresar'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
