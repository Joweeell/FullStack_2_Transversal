# Pastelería Mil Sabores — Frontend

Frontend de la tienda online construido con React y Vite. La API Spring Boot vive en el repositorio separado `MilSabores-Backend`. Clona ambos repositorios en carpetas hermanas dentro de `Downloads` para usar la configuración local descrita aquí.

## Requisitos

- Node.js y npm
- Java 17
- Maven 3.9+
- Docker Desktop (para iniciar MySQL con Compose)

## Configuración de la base de datos

En PowerShell, desde la raíz:

```powershell
Copy-Item ..\MilSabores-Backend\.env.example ..\MilSabores-Backend\.env
```

Edita `..\MilSabores-Backend\.env` y reemplaza las contraseñas de ejemplo. Inicia MySQL:

```powershell
docker compose --env-file ..\MilSabores-Backend\.env -f ..\MilSabores-Backend\compose.yaml up -d
```

## Iniciar la API

En una terminal PowerShell:

```powershell
Set-Location ..\MilSabores-Backend
$env:DB_URL = "jdbc:mysql://localhost:3306/milsabores?createDatabaseIfNotExist=true&serverTimezone=UTC"
$env:DB_USERNAME = "milsabores_app"
$env:DB_PASSWORD = "tu_clave_local"
$env:ADMIN_EMAIL = "admin@milsabores.cl"
$env:ADMIN_PASSWORD = "define_una_clave_segura"
mvn spring-boot:run
```

La API escucha en `http://localhost:8080`. En el primer inicio crea las categorías y productos de ejemplo. La cuenta administradora inicial se crea solo si se definen `ADMIN_EMAIL` y `ADMIN_PASSWORD`.

## Iniciar el frontend

En otra terminal, desde la raíz:

```powershell
npm install
npm run dev
```

Vite redirige `/api` a `http://localhost:8080`. Para apuntar a otra API, configura `VITE_API_URL` en `.env`; `VITE_API_URL=/api` es el valor predeterminado.

## Funcionalidades

- Catálogo y categorías desde MySQL, con búsqueda y carrito persistente en el navegador.
- Registro de clientes e inicio/cierre de sesión con contraseñas BCrypt, sesión de servidor `HttpOnly`, CSRF y permisos por rol.
- Roles diferenciados: clientes compran y consultan sus pedidos; vendedores consultan productos y pedidos; administradores gestionan el sistema.
- Checkout autenticado: el servidor vuelve a validar productos, stock y precios antes de guardar cada pedido.
- Consulta de pedidos propios para clientes.
- Panel de administración protegido: resumen de ventas, CRUD de productos y categorías, administración de roles y usuarios, y actualización de estados de pedidos.
- Acciones administrativas restringidas a usuarios con rol `ADMIN`; el registro público solo crea clientes.

## Endpoints principales

| Método | Endpoint | Acceso |
| --- | --- | --- |
| GET | `/api/products`, `/api/categories` | Público |
| POST | `/api/auth/register` | Público, con CSRF |
| POST | `/api/auth/login` | Público, con CSRF |
| GET | `/api/auth/me` | Sesión iniciada |
| POST | `/api/auth/logout` | Sesión iniciada, con CSRF |
| POST, GET | `/api/orders` | Cliente autenticado |
| GET | `/api/seller/products`, `/api/seller/orders` | Vendedor o administrador |
| GET, POST, PUT, DELETE | `/api/admin/products`, `/api/admin/categories` | Administrador |
| GET, PUT, DELETE | `/api/admin/users` | Administrador |
| GET, PUT | `/api/admin/orders` | Administrador |
| GET | `/api/admin/dashboard` | Administrador |

Las rutas de escritura requieren el token CSRF entregado por `GET /api/auth/csrf`. El frontend ya lo gestiona.

## Pruebas del frontend

```powershell
npm test
npm run lint
npm run build
```
