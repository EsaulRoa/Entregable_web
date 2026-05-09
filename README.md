# Nova Salud - Sistema de Gestión de Farmacia

Este proyecto es una aplicación web integral para la gestión de inventario y ventas de una farmacia, denominada "Nova Salud".

## Estructura del Proyecto

El proyecto está dividido en dos partes principales:

-   **Backend:** API REST construida con Node.js, Express, TypeScript y Sequelize (ORM para MySQL).
-   **Frontend:** Aplicación de página única (SPA) construida con React, TypeScript y Vite, utilizando CSS puro para el diseño.

---

## Backend (`/backend`)

### Tecnologías principales
- **Node.js & Express:** Servidor y manejo de rutas.
- **Sequelize:** ORM para la gestión de la base de datos MySQL.
- **JWT (JSON Web Tokens):** Autenticación segura.
- **Bcrypt:** Encriptación de contraseñas.
- **TypeScript:** Tipado estático para un desarrollo robusto.

### Modelos de Datos
- **User:** Gestiona administradores y vendedores. Las contraseñas se encriptan automáticamente mediante hooks de Sequelize.
- **Product:** Gestiona el inventario de medicamentos (stock, precios, vencimientos).
- **Sale:** Registra la cabecera de las ventas (total, fecha, usuario que realizó la venta).
- **SaleItem:** Detalle de cada venta (productos vendidos, cantidad, precio unitario).

### Endpoints Principales
- `POST /api/auth/login`: Inicio de sesión y generación de token.
- `GET /api/products`: Lista de productos.
- `GET /api/products/alerts`: Productos con stock por debajo del mínimo.
- `POST /api/sales`: Registro de ventas con transacciones ACID (asegura integridad del stock).
- `POST /api/users`: Creación de nuevos usuarios (admin/vendedor).

---

## Frontend (`/frontend`)

### Tecnologías principales
- **React 18:** Biblioteca para la interfaz de usuario.
- **React Router 7:** Gestión de navegación y rutas protegidas.
- **Axios:** Cliente HTTP para comunicación con la API.
- **Recharts:** Visualización de datos y estadísticas en el Dashboard.
- **CSS Vanilla:** Estilos personalizados con paleta de colores celeste/médica.

### Arquitectura de la Interfaz
- **Layout con Sidebar:** Menú lateral persistente para navegación rápida.
- **Dashboard:** Panel visual con tarjetas de métricas, gráficos de stock y alertas críticas.
- **Sistema de Autenticación:** Pantalla de Login que gestiona la persistencia de la sesión mediante `localStorage`.

---

## Requisitos Previos
1. **Node.js** instalado.
2. **MySQL** (XAMPP, WAMP o instalación directa).
3. Base de datos creada: `CREATE DATABASE nova_salud;`

## Instalación y Ejecución

### 1. Configurar el Backend
```bash
cd backend
npm install
# Asegúrate de configurar el archivo .env con tus credenciales de MySQL
npm run dev
```

### 2. Configurar el Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## Seguridad
- Las contraseñas nunca se guardan en texto plano en la base de datos.
- Se utiliza el patrón de transacciones en las ventas para evitar inconsistencias en el inventario.
- El frontend protege las rutas mediante validación de tokens JWT.
