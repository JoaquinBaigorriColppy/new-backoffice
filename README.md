# Backoffice React

Backoffice interno de Colppy. Migrado de Vue 2 + Laravel 5.7 a **React 19 + NestJS**.

## Stack tecnologico

| Capa | Tecnologia | Version |
|------|-----------|---------|
| Frontend | React + TypeScript | 19.2 |
| Build | Vite | 7.3 |
| Estilos | Tailwind CSS v4 + Radix UI + Framer Motion | 4.2 |
| State | Zustand | 5.0 |
| Routing | React Router | 7.13 |
| Forms | React Hook Form | 7.71 |
| Backend | NestJS | 11.0 |
| ORM | TypeORM | 0.3.28 |
| DB (opcion A) | MySQL | 5.6+ |
| DB (opcion B) | PostgreSQL | 13+ |
| Auth | JWT + Passport | - |

## Requisitos previos

- **Node.js** >= 18 (recomendado: 20 LTS)
- **npm** >= 9
- **Base de datos**: MySQL 5.6+ **o** PostgreSQL 13+
- **Git**

## Estructura del proyecto

```
backofficeReact/
├── src/                          # Frontend React
│   ├── api/                      # Axios client + endpoints
│   ├── components/
│   │   ├── auth/                 # LoginModal
│   │   ├── company/              # Modales de empresa
│   │   ├── layout/               # Navbar
│   │   ├── motion/               # Animaciones (Framer Motion)
│   │   └── ui/                   # Componentes base (Button, Input, Dialog, etc.)
│   ├── hooks/                    # Custom hooks
│   ├── lib/                      # Utilidades (cn)
│   ├── pages/                    # Paginas principales
│   ├── router/                   # Rutas + layouts
│   ├── store/                    # Zustand stores (auth, theme)
│   └── types/                    # TypeScript types
├── backend/                      # NestJS API
│   ├── src/
│   │   ├── auth/                 # Login, JWT, Passport
│   │   ├── users/                # User entity + service
│   │   ├── company/              # Empresa, Plan entities
│   │   ├── history/              # Historial entity
│   │   ├── backoffice-user/      # CRUD usuarios backoffice
│   │   ├── colppy-user/          # CRUD usuarios colppy
│   │   ├── pricing/              # Pricing/estrategias
│   │   ├── reports/              # Reportes
│   │   ├── files/                # Carga de archivos (S3)
│   │   └── consultations/        # Consultas
│   └── migrations/               # SQL migrations
├── .env                          # Frontend env (VITE_API_URL)
├── backend/.env                  # Backend env (DB, JWT, etc.)
├── backend/.env.postgres         # Backend env para PostgreSQL
└── backend/.env.example          # Template de env
```

## Instalacion

### 1. Clonar el repositorio

```bash
git clone <url-del-repo> backofficeReact
cd backofficeReact
```

### 2. Instalar dependencias

```bash
# Frontend (desde la raiz)
npm install

# Backend
cd backend && npm install && cd ..
```

### 3. Configurar variables de entorno

#### Frontend

Crear `.env` en la raiz del proyecto:

```env
VITE_API_URL=http://localhost:3002/api
```

#### Backend

Copiar el template y editar:

```bash
cp backend/.env.example backend/.env
```

Editar `backend/.env` con los datos de tu base de datos (ver seccion 4).

### 4. Base de datos

Elegir **UNA** de estas opciones:

#### Opcion A: PostgreSQL (recomendado para desarrollo)

No interfiere con la base de datos MySQL original.

**4a.1. Tener PostgreSQL corriendo.**

Si usas Docker:

```bash
docker run -d --name backoffice-postgres \
  -e POSTGRES_HOST_AUTH_METHOD=trust \
  -p 5432:5432 \
  postgres:13
```

**4a.2. Crear la base de datos y seedear:**

```bash
# Si PostgreSQL corre en Docker:
docker cp backend/migrations/init_backoffice2_postgres.sql backoffice-postgres:/tmp/init.sql
docker exec backoffice-postgres psql -U postgres -f /tmp/init.sql

# Si PostgreSQL corre localmente:
psql -U postgres -f backend/migrations/init_backoffice2_postgres.sql
```

Esto crea la base `backoffice2` con:
- 2 usuarios: `admin` / `secret` y `admin2` / `secret`
- 9 roles con su matriz completa de permisos (53 permisos)
- Tablas: users, roles, permissions, historial + tablas pivot

**4a.3. Configurar el backend:**

```bash
cp backend/.env.postgres backend/.env
```

Editar `backend/.env` si es necesario:

```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_DATABASE=backoffice2
DB_USERNAME=postgres
DB_PASSWORD=
```

#### Opcion B: MySQL

Requiere acceso a la base de datos `backoffice` existente con las tablas de Spatie ya creadas.

**4b.1. Ejecutar migracion (si no existe la columna permissions):**

```bash
mysql -u root -p -h <host> backoffice < backend/migrations/001_add_permissions_to_users.sql
```

**4b.2. Configurar el backend:**

Editar `backend/.env`:

```env
DB_TYPE=mysql
DB_HOST=<host>
DB_PORT=3306
DB_DATABASE=backoffice
DB_USERNAME=root
DB_PASSWORD=<password>
```

> La base MySQL requiere que las tablas de Spatie (permissions, roles, model_has_roles, role_has_permissions, model_has_permissions) ya existan. Estas se crean con los seeders de Laravel del proyecto original.

### 5. Conexion secundaria — Colppy DB (opcional)

El backend puede conectarse a la base `colppy` (MySQL) para datos de empresas y planes.

En `backend/.env`:

```env
DB_HOST_TEST=<host-mysql-colppy>
DB_PORT_TEST=3306
DB_DATABASE_TEST=colppy
DB_USERNAME_TEST=root
DB_PASSWORD_TEST=<password>
```

> Si no configuras esta conexion, el backend arranca igualmente pero las paginas Company, Pricing y Usuarios Colppy no cargaran datos.

## Levantar el proyecto

### Desarrollo (frontend + backend juntos)

```bash
# Con PostgreSQL
npm run dev:all:pg

# Con MySQL
npm run dev:all
```

### Desarrollo (por separado)

```bash
# Terminal 1 — Frontend (puerto 5173)
npm run dev

# Terminal 2 — Backend (puerto 3002)
cd backend && npm run start:dev
```

### Verificar que funciona

| Servicio | URL |
|----------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3002/api |
| Health check | http://localhost:3002/api/auth/login (POST) |

### Credenciales por defecto (PostgreSQL)

| Usuario | Password | Rol |
|---------|----------|-----|
| admin | secret | admin (todos los permisos) |
| admin2 | secret | admin (todos los permisos) |

## Scripts disponibles

### Root (Frontend)

| Comando | Descripcion |
|---------|-------------|
| `npm run dev` | Vite dev server con hot reload |
| `npm run build` | Build de produccion (tsc + vite) |
| `npm run preview` | Preview del build |
| `npm run lint` | ESLint |
| `npm run dev:all` | Frontend + Backend con MySQL |
| `npm run dev:all:pg` | Frontend + Backend con PostgreSQL |

### Backend (`cd backend`)

| Comando | Descripcion |
|---------|-------------|
| `npm run start:dev` | NestJS watch mode |
| `npm run start:dev:pg` | NestJS watch mode (PostgreSQL) |
| `npm run build` | Compila a dist/ |
| `npm run start:prod` | Ejecuta build compilado |
| `npm run test` | Ejecuta tests |

## API Endpoints principales

| Metodo | Ruta | Auth | Descripcion |
|--------|------|------|-------------|
| POST | `/api/auth/login` | No | Login (username + password) |
| POST | `/api/auth/refresh` | No | Refrescar token JWT |
| GET | `/api/auth/logout` | Si | Cerrar sesion |
| GET | `/api/profile` | Si | Obtener perfil del usuario |
| PUT | `/api/profile` | Si | Actualizar perfil |
| GET | `/api/profile/permissions` | Si | Permisos del usuario |

## Variables de entorno — Referencia

### Frontend (.env)

| Variable | Requerida | Descripcion | Default |
|----------|-----------|-------------|---------|
| `VITE_API_URL` | Si | URL base de la API | - |

### Backend (backend/.env)

| Variable | Requerida | Descripcion | Default |
|----------|-----------|-------------|---------|
| `NODE_ENV` | No | Entorno | `development` |
| `PORT` | No | Puerto del servidor | `3002` |
| `FRONTEND_URL` | No | URL del frontend (CORS) | `http://localhost:5173` |
| `DB_TYPE` | No | `mysql` o `postgres` | `mysql` |
| `DB_HOST` | Si | Host de la DB | - |
| `DB_PORT` | No | Puerto de la DB | `3306`/`5432` |
| `DB_DATABASE` | Si | Nombre de la DB | `backoffice` |
| `DB_USERNAME` | Si | Usuario de la DB | - |
| `DB_PASSWORD` | Si | Password de la DB | - |
| `DB_HOST_TEST` | No | Host de DB Colppy (lectura) | - |
| `DB_DATABASE_TEST` | No | Nombre de DB Colppy | `colppy` |
| `JWT_SECRET` | Si | Secret para firmar JWT | - |
| `JWT_REFRESH_SECRET` | Si | Secret para refresh tokens | - |
| `REGISTRATION_SECRET` | Si | Secret para registro | - |

## Sistema de permisos

Usa tablas estilo Spatie (Laravel):

- `roles` — Roles (admin, customer-admin, sales, finance, etc.)
- `permissions` — Permisos (`company.list`, `user.edit`, etc.)
- `role_has_permissions` — Que permisos tiene cada rol
- `model_has_roles` — Que rol tiene cada usuario

En el frontend:

```tsx
const { can } = useAuthStore();
if (can('company', 'list')) { /* mostrar */ }
```

## Tema y dark mode

El proyecto usa design tokens semanticos en `src/index.css` con Tailwind v4 `@theme`:

- **Colores**: `primary`, `accent`, `danger`, `warning` (con escala 50-900)
- **Superficies**: `surface`, `surface-raised`, `surface-overlay`
- **Texto**: `text-primary`, `text-secondary`, `text-muted`
- **Dark mode**: Toggle en navbar (light / dark / system), persistido en localStorage

### Componentes UI (src/components/ui/)

Basados en Radix UI + Tailwind (estilo shadcn/ui):

Button, Input, Dialog, DropdownMenu, Tabs, Card, Badge, Skeleton, Table, Tooltip, ThemeToggle

### Animaciones (src/components/motion/)

Framer Motion para:
- Transiciones de pagina (fade + slide)
- Animaciones de entrada (FadeIn con scroll-trigger)
- Listas escalonadas (StaggerList)

## Build de produccion

```bash
# Frontend — genera dist/
npm run build

# Backend — genera backend/dist/
cd backend && npm run build

# Ejecutar backend en produccion
cd backend && NODE_ENV=production node dist/main.js
```

El frontend compilado (`dist/`) es una SPA estatica servible con nginx, Caddy, o cualquier hosting estatico.

## Troubleshooting

### El backend no conecta a la DB

1. Verificar que la DB esta corriendo
2. Verificar credenciales en `backend/.env`
3. Verificar que `DB_TYPE` coincide con tu motor (`mysql` o `postgres`)
4. Para PostgreSQL: verificar que la DB `backoffice2` existe (`psql -U postgres -l`)

### Error CORS en el frontend

1. Verificar `VITE_API_URL` en `.env` apunta al backend
2. Verificar `FRONTEND_URL` en `backend/.env`
3. Verificar que el backend esta corriendo en el puerto correcto

### Permisos vacios despues del login

1. Verificar que las tablas `permissions`, `roles`, `model_has_roles` tienen datos
2. Para PostgreSQL: re-ejecutar `init_backoffice2_postgres.sql`

### El frontend no carga estilos

1. Verificar: `npm ls tailwindcss`
2. Limpiar cache: `rm -rf node_modules/.vite && npm run dev`
