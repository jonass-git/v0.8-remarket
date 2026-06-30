# ReMarket — Plataforma de Compraventa de Segunda Mano

Versión integrada v0.8. Proyecto Final de Máster Full Stack — UNIR.

## Stack

- **Frontend**: Angular 21 (standalone components, signals), Bootstrap 5.3, SweetAlert2
- **Backend**: Node.js 22, Express 4, MySQL 8
- **Auth**: JWT con `Authorization: Bearer ...`
- **API docs**: Swagger UI en `/api/docs` con tema ReMarket

## Estructura

```
.
├── backend/          # API REST (Node + Express + MySQL)
├── frontend/         # SPA (Angular 21)
├── docs/             # Enunciado, BBDD.sql original, README del proyecto
└── README.md         # este fichero
```

## Arranque rápido

### 1. Base de datos

```bash
# Asumiendo MySQL corriendo con usuario admin/admin
mysql -uadmin -padmin < docs/BBDD.sql
mysql -uadmin -padmin < backend/db/BBDD.sql
mysql -uadmin -padmin proyect_shop_BD < backend/db/seed_data.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Editar .env: poner DB_HOST, DB_USER, DB_PASS, JWT_SECRET de tu entorno
npm install
npm run dev          # http://localhost:3000
# Docs: http://localhost:3000/api/docs
```

### 3. Frontend

```bash
cd frontend
npm install
npm start            # http://localhost:4200
```

### 4. Login

Cuentas seed (todas con password `Password1!`):

| Email | Rol | Notas |
|-------|-----|-------|
| `sofia@example.com` | user | 7 artículos propios |
| `miguel@example.com` | user | 5 artículos |
| `carlos.mod@example.com` | moderator | Acceso a `/mod-dashboard` |
| `laura.admin@example.com` | admin | Acceso a `/admin-dashboard` |

## Features implementadas

- Auth (registro, login, perfil propio, JWT)
- CRUD de artículos con subida de fotos (data-URL), filtros y paginación
- Sistema de favoritos
- Mensajería interna (conversación + thread)
- Reportes y moderación (mantener / retirar artículo)
- Valoraciones tras venta
- Gestión de usuarios (admin): roles, bloqueo, stats globales
- Gestión de categorías y marcas (admin)
- Swagger UI con tema de marca

## Stack visual

- Color principal: `#198754` (verde ReMarket)
- Color navbar/footer: `#0f172a` (dark slate)
- Fuente: Inter
- Logo "RM" en SVG
- Iconos: Bootstrap Icons

## Notas

- **.env no se versiona**. Hay un `.env.example` con la configuración por defecto.
- **node_modules tampoco**. Después de clonar: `npm install` en `backend/` y en `frontend/`.
- La BBDD se llama `proyect_shop_BD`. Si quieres otro nombre, edita `backend/db/BBDD.sql`, `backend/db/seed_data.sql` y `backend/.env`.
- En WSL2, si MySQL está en Windows, el host del backend debe ser la IP del gateway de WSL (no `localhost`). Ejecuta `ip route | grep default` para obtenerla.
