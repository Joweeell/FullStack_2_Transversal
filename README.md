# Pasteleria Mil Sabores - Frontend

Aplicacion web de comercio electronico desarrollada para
la asignatura Desarrollo Fullstack II de Duoc UC.

## Tecnologias

- React
- Vite
- JavaScript
- React Router
- Bootstrap
- CSS
- API REST
- JWT
- Webpay Plus Sandbox
- Vitest
- React Testing Library

## 1. Requisitos previos

- Node.js 22.12 o superior (recomendado Node.js 24).
- npm.
- Git.
- Backend Mil Sabores iniciado.
- MySQL configurado en el backend.

Comprobar las instalaciones:

```powershell
node -v
npm.cmd -v
git --version
```

## 2. Clonar el repositorio

```powershell
git clone -b feature/webpay https://github.com/Joweeell/FullStack_2_Transversal.git
cd FullStack_2_Transversal
```

## 3. Instalar dependencias

```powershell
npm.cmd install
```

## 4. Iniciar el backend

Antes de iniciar React, configurar e iniciar el backend
siguiendo las instrucciones de su README:

https://github.com/Joweeell/MilSabores-Backend/tree/feature/webpay

El backend debe estar disponible en:

http://localhost:8080

## 5. Configurar la conexion con el backend

Ejecutar en PowerShell:

```powershell
$env:VITE_API_URL="/api"
$env:API_PROXY_TARGET="http://localhost:8080"
```

Vite utiliza un proxy para enviar las solicitudes
al backend Spring Boot.

## 6. Iniciar el frontend

```powershell
npm.cmd run dev
```

Abrir:

http://localhost:5173

Mantener el frontend y el backend ejecutandose
en terminales separadas.

## 7. Funcionalidades publicas

- Pagina de inicio.
- Catalogo de productos.
- Buscador y filtros.
- Categorias.
- Detalle de productos.
- Ofertas y descuentos.
- Blog.
- Nosotros.
- Contacto.
- Registro e inicio de sesion.

## 8. Roles del sistema

### Cliente - CUSTOMER

- Consultar productos.
- Agregar productos al carrito.
- Modificar cantidades.
- Configurar direccion de entrega.
- Realizar pagos simulados mediante Webpay.
- Consultar el resultado del pago.
- Revisar historial de pedidos.

### Administrador - ADMIN

- Dashboard administrativo.
- Gestion de productos.
- Gestion de categorias.
- Gestion de usuarios.
- Gestion de pedidos.
- Revision de mensajes de contacto.
- Configuracion de descuentos.
- Control de stock critico.
- Subida de imagenes desde el computador.
- Uso de URL de imagenes externas.

### Vendedor - SELLER

- Consultar productos.
- Consultar inventario.
- Consultar pedidos.
- Revisar detalles de productos y pedidos.

## 9. Rutas principales

| Ruta | Descripcion |
| --- | --- |
| / | Inicio |
| /productos | Catalogo |
| /ofertas | Ofertas |
| /blog | Blog |
| /nosotros | Nosotros |
| /contacto | Contacto |
| /registro | Registro |
| /iniciar-sesion | Inicio de sesion |
| /carrito | Carrito |
| /pago/resultado | Resultado del pago |
| /mis-pedidos | Historial del cliente |
| /admin | Panel administrativo |
| /admin/productos | Gestion de productos |
| /admin/pedidos | Gestion de pedidos |
| /vendedor | Panel vendedor |

## 10. Subida de imagenes

Desde el panel administrativo:

1. Entrar a Gestion de productos.
2. Seleccionar Nuevo producto o Editar.
3. Completar los datos del producto.
4. Ingresar una URL o seleccionar una imagen local.
5. Esperar a que termine la subida.
6. Revisar la vista previa.
7. Guardar el producto.

Formatos permitidos: JPG y PNG.
Tamano maximo: 5 MB.

Las imagenes se almacenan en el backend, no en React.

## 11. Webpay Plus

El checkout utiliza el ambiente de integracion de Transbank.

Flujo:

Carrito -> Backend -> Webpay Sandbox -> Confirmacion -> Resultado

El backend calcula el monto y verifica el estado del pago.
El carrito se limpia cuando se confirma la aprobacion.

No se realizan cobros reales.
No utilizar tarjetas bancarias reales.

## 12. Compilar para produccion

```powershell
npm.cmd run build
```

Los archivos generados se encuentran en dist/.

## 13. Pruebas automatizadas

```powershell
npm.cmd run test
```

Cobertura:

```powershell
npm.cmd run test:coverage -- --coverage.include="src/**/*.{js,jsx}"
```

Las pruebas existentes deben actualizarse para cubrir
las nuevas funcionalidades de Webpay y subida de imagenes.

## 14. Problemas frecuentes

### npm no se reconoce o PowerShell bloquea npm.ps1

Utilizar npm.cmd en lugar de npm.

### No aparecen los productos

Comprobar que el backend este iniciado en el puerto 8080.

### Error de autenticacion

Comprobar la configuracion JWT del backend e iniciar sesion nuevamente.

### No aparecen las imagenes subidas

Comprobar que la carpeta uploads/products exista en el backend
y que contenga las imagenes correspondientes.

### Error al conectar con Webpay

Comprobar las variables de entorno del backend y utilizar
exclusivamente el ambiente sandbox.

## Repositorio backend

https://github.com/Joweeell/MilSabores-Backend/tree/feature/webpay

## Proyecto academico

Duoc UC - Ingenieria en Informatica
Desarrollo Fullstack II
Pasteleria Mil Sabores
