# Ops Dashboard Angular

Dashboard operativo para la gestión de registros (operaciones) construido con **Angular 22** (standalone), **TypeScript**, **RxJS** y **Tailwind CSS v4**. Incluye un **mock API local** para ejecutar y probar el proyecto de inmediato, sin depender de un backend real.

## ¿Qué es este proyecto?

`ops-dashboard-angular` es una aplicación web tipo panel administrativo enfocada en operaciones. Permite a un usuario autenticado:

- Iniciar sesión y mantener una sesión local basada en token.
- Visualizar un listado de registros operativos.
- Buscar, filtrar, ordenar y paginar registros.
- Crear, editar y eliminar registros desde un panel lateral (drawer).
- Exportar el resultado actual a CSV.
- Manejar estados reales de interfaz: carga (skeleton), vacío, error con reintento y sesión expirada.

El proyecto está diseñado con una arquitectura modular para que sea fácil de mantener y conectar a una API real cambiando únicamente la configuración de entorno.

## Tecnologías

- **Angular 22** (standalone components, nueva sintaxis de control flow)
- **TypeScript**
- **RxJS** (flujo de datos y consumo HTTP)
- **Tailwind CSS v4** (estilos utilitarios)
- **Angular Router** (rutas con lazy loading)
- **Reactive Forms** (formularios y validaciones)
- **Vitest** (pruebas unitarias vía `@angular/build:unit-test`)
- **Node.js mock server** (`mock/server.mjs`) para pruebas locales

## Funcionalidades principales

### Autenticación y seguridad
- Login con formulario reactivo y validaciones.
- `authGuard` para proteger rutas privadas.
- `guestGuard` para evitar acceso al login cuando ya hay sesión.
- Interceptor HTTP que agrega `Authorization: Bearer <token>` a las peticiones de la API.
- Manejo centralizado de **401**: muestra aviso de sesión expirada, limpia la sesión y redirige a `/login?reason=expired`.

### Gestión de registros
- Tabla con datos operativos (nombre, responsable, estado, prioridad, categoría, monto, actualización).
- **Búsqueda** por nombre, responsable o categoría.
- **Filtros** por estado y prioridad.
- **Ordenamiento** por columnas (asc/desc).
- **Paginación** configurable.
- **Skeleton** de carga.
- **Estado vacío** (con o sin filtros).
- **Estado de error** con botón de reintento.
- **Exportación CSV** respetando búsqueda/filtros/orden actuales.

### Formulario de registros
- Panel lateral responsive para crear y editar.
- Reactive Form con validaciones (campos obligatorios, longitud mínima, monto >= 0).
- Confirmación antes de eliminar.

## Arquitectura del proyecto

```text
src/app/
  core/                         # Núcleo de la app (singleton / transversal)
    guards/
      auth.guard.ts             # authGuard y guestGuard
    interceptors/
      auth.interceptor.ts       # Bearer token + manejo de 401
    models/
      auth.model.ts             # User, LoginRequest/Response, AuthSession
      record.model.ts           # OpsRecord, RecordPayload, PagedResult
    services/
      auth.service.ts           # Login/logout, sesión, token (signals + localStorage)
      notification.service.ts   # Toast/notificaciones globales

  shared/                       # Componentes reutilizables
    components/
      toast/                    # Avisos globales
      status-badge/             # Badge de estado/prioridad
      confirm-dialog/           # Confirmación de acciones destructivas

  features/                     # Funcionalidades por dominio
    auth/
      login/                    # Pantalla de inicio de sesión
    dashboard/
      dashboard-layout.component.ts  # Layout principal (shell)
    records/
      components/
        record-form/            # Formulario lateral crear/editar
      models/
        records-query.model.ts  # Query de búsqueda/filtros/orden/paginación
      services/
        records.service.ts      # CRUD + aplicación de query sobre datos
      records-page.component.ts # Página principal de registros

  app.routes.ts                 # Rutas (lazy loading por feature)
  app.config.ts                 # Providers (router, http, interceptor)
  app.ts                        # Componente raíz

mock/
  db.json                       # Datos de prueba
  server.mjs                    # Mock API (login + CRUD protegido por token)

src/environments/
  environment.ts                # Configuración desarrollo (API local)
  environment.prod.ts           # Configuración producción
```

### Decisiones de diseño
- **Standalone + lazy loading**: reduce acoplamiento y carga por demanda.
- **Signals para estado local/servicios**: estado simple y explícito (sesión, UI).
- **RxJS para HTTP**: composición clara de flujos asíncronos.
- **Capa core/shared/features**: separa responsabilidades y facilita escalar.
- **Configuración por environment**: cambiar de mock a API real sin tocar la lógica.

## Requisitos

- Node.js 20+ (recomendado)
- npm 10+

## Instalación

```bash
npm install
```

## Ejecución local (con mock server)

Levanta la API mock y la app en **dos terminales**.

### Terminal 1: API mock

```bash
npm run api
```

Mock API disponible en `http://localhost:3001`.

Credenciales de prueba:
- **Correo:** `admin@ops.com`
- **Contraseña:** `admin123`

### Terminal 2: Aplicación Angular

```bash
npm start
```

Aplicación disponible en `http://localhost:4200`.

> El mock server persiste cambios en `mock/db.json` (crear/editar/eliminar se mantienen entre reinicios del mock).

## Scripts disponibles

- `npm start` — servidor de desarrollo (`http://localhost:4200`).
- `npm run api` — mock API local (`http://localhost:3001`).
- `npm run build` — build de producción.
- `npm test` — pruebas unitarias (Vitest).
- `npm run watch` — build en modo watch.

## Apuntar a una API real (`environment.ts`)

La configuración de la API se centraliza en:

- `src/environments/environment.ts` (desarrollo)
- `src/environments/environment.prod.ts` (producción)

### 1) Configurar URL y rutas

Edita `src/environments/environment.ts`:

```ts
export const environment = {
  production: false,
  // URL base de tu API real
  apiUrl: 'https://api.tu-dominio.com',

  // Ruta del login (se concatena a apiUrl)
  authLoginPath: '/login',

  // Ruta del recurso de registros (se concatena a apiUrl)
  recordsPath: '/records',
};
```

Ejemplos:
- API local real: `apiUrl: 'http://localhost:8080'`
- API con prefijo: `apiUrl: 'https://api.tu-dominio.com/api/v1'`, `authLoginPath: '/auth/login'`, `recordsPath: '/records'`

### 2) Contrato esperado por la app

La app funciona de inmediato con el mock incluido. Para una API real, adapta tu backend a este contrato o ajusta los servicios/modelos indicados.

#### Login — `POST {apiUrl}{authLoginPath}`

Request:
```json
{ "email": "user@dominio.com", "password": "******" }
```

Response esperado:
```json
{
  "token": "<jwt-o-token>",
  "user": { "id": 1, "name": "Nombre", "email": "user@dominio.com", "role": "admin" }
}
```

> Si tu API devuelve otra forma (por ejemplo `accessToken` o `data.user`), ajusta `src/app/core/services/auth.service.ts` y `src/app/core/models/auth.model.ts`.

#### Registros — `{apiUrl}{recordsPath}`

- `GET /records` → arreglo de registros.
- `POST /records` → crea un registro.
- `PATCH /records/:id` → actualiza un registro (cambia a `PUT` en `RecordsService` si tu API lo requiere).
- `DELETE /records/:id` → elimina un registro.

Modelo:
```ts
export interface OpsRecord {
  id: number;
  name: string;
  owner: string;
  status: 'active' | 'pending' | 'inactive';
  priority: 'high' | 'medium' | 'low';
  category: string;
  amount: number;
  updatedAt: string; // ISO date
}
```

> Nota: el listado se consulta como `GET /records` y la búsqueda/filtro/orden/paginación se aplican en cliente (`RecordsService`). Si tu API pagina/filtra en servidor, adapta `RecordsService.list()` para enviar query params y mapear la respuesta paginada.

### 3) Autenticación Bearer

El interceptor (`src/app/core/interceptors/auth.interceptor.ts`) agrega automáticamente:

```http
Authorization: Bearer <token>
```

a las requests cuyo URL comienza con `environment.apiUrl`. Si tu backend usa otro esquema, ajústalo en ese archivo.

### 4) Sesión expirada (401)

Ante una respuesta `401` (excepto en login), el interceptor:
- muestra un aviso de sesión expirada,
- limpia la sesión local,
- redirige a `/login?reason=expired`.

## Pruebas unitarias

Se incluyen 3 pruebas unitarias clave:

1. `src/app/core/services/auth.service.spec.ts` — login guarda token/sesión y expone el usuario autenticado.
2. `src/app/core/services/auth.service.spec.ts` — logout limpia la sesión y redirige a `/login`.
3. `src/app/features/records/components/record-form/record-form.component.spec.ts` — validación del formulario, emisión de payload válido y precarga en modo edición.

Ejecutar:

```bash
npm test -- --watch=false
```

## Build de producción

```bash
npm run build
```

El build de producción usa `src/environments/environment.prod.ts` mediante `fileReplacements` en `angular.json`. Ajusta ese archivo con la URL real antes de desplegar.

## Notas

- El mock server (`mock/server.mjs`) valida un token con formato `mock-token-<id>` y expone `/login` y `/records`.
- Para producción, se recomienda mover la persistencia de sesión a una estrategia acorde a tu seguridad (por ejemplo, refresh tokens/httpOnly cookies) según tu backend.
