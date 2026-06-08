# Análisis Técnico y de Arquitectura - Proyecto CoatlX Systems

Este documento contiene un análisis detallado sobre cómo está estructurado el proyecto, cómo se conecta cada módulo de código entre el Frontend y el Backend para lograr el funcionamiento completo del sistema, y el detalle de las tecnologías y librerías utilizadas.

---

## 1. Arquitectura General y Conectividad (Cliente-Servidor)

El sistema se basa en una arquitectura desacoplada **SPA (Single Page Application)** en el cliente y un servidor de **API RESTful** en el backend.

```mermaid
graph TD
    subgraph Frontend [Puerto 5173]
        Browser[Navegador del Usuario]
        Zustand[Auth Store - Zustand]
        Axios[Cliente Axios + Interceptores]
    end

    subgraph Backend [Puerto 8001]
        Django[Django REST Framework]
        SQLite[(Base de Datos SQLite)]
        Media[Archivos Media /media/users/]
    end

    Browser -- Interacción de UI --> Zustand
    Browser -- Peticiones API (Bearer JWT) --> Axios
    Axios -- HTTP Requests --> Django
    Django -- CRUD --> SQLite
    Django -- Devuelve Datos + Foto --> Axios
    Browser -- Carga Directa de Imágenes --> Media
```

### Gestión de Puertos de Desarrollo
* **Frontend (Vite):** Se ejecuta por defecto en el puerto `5173`.
* **Backend (Django):** En desarrollo, para evitar colisiones con otros servicios o restricciones locales, el comando de Django se inicia en el puerto `8001` (ej. `python manage.py runserver 8001`).
* **Comunicación CORS:** En el archivo de configuración de Django (`settings/local.py` o `base.py`), se habilita `django-cors-headers` permitiendo que el origen `http://localhost:5173` consuma los endpoints de la API en `http://127.0.0.1:8001/api/`.

### Resolución de Archivos Multimedia (Media URLs)
Cuando un usuario carga su avatar desde el perfil, Django guarda la foto en el sistema de archivos (ruta física `/media/users/...`) y en la base de datos se almacena el string relativo (ej. `users/foto.jpg`). 

Al consultar el perfil mediante `/api/profile/`, la API puede retornar la URL absoluta estructurada por defecto en el puerto `8000`. Para solucionar esto en desarrollo y permitir que la app cliente cargue correctamente el recurso desde el puerto `8001`, se utiliza la función utilidad `getPhotoUrl` (definida en `@coatlx/ui`):
```typescript
export function getPhotoUrl(foto: string | null | undefined) {
    if (!foto) return null;
    const apiHost = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
    if (foto.startsWith('http')) {
        // Reemplaza los puertos legacy 8000 con el puerto activo (8001) configurado en VITE_API_URL
        return foto.replace('http://127.0.0.1:8000', apiHost).replace('http://localhost:8000', apiHost);
    }
    const path = foto.startsWith('/') ? foto : `/${foto}`;
    return `${apiHost}${path}`;
}
```

---

## 2. Estructura del Frontend (Monorepo con Workspaces)

La raíz de desarrollo frontend se encuentra en `coatlx-frontend-monorepo` estructurada mediante **npm Workspaces**. Esto permite separar el código en paquetes lógicos independientes y reutilizables sin necesidad de publicarlos en repositorios NPM externos.

```
coatlx-frontend-monorepo/
├── package.json (Configura workspaces: ["apps/*", "packages/*"])
├── apps/
│   └── starter-app/ (Aplicación React principal que ve el usuario)
└── packages/
    ├── ui/ (Biblioteca de componentes visuales reutilizables)
    └── auth/ (Módulo lógico para la gestión de APIs y sesión del usuario)
```

### Flujo de Dependencias
* **`starter-app`** importa componentes gráficos desde `@coatlx/ui` y lógica de autenticación/API de `@coatlx/auth`.
* Durante la instalación de dependencias en el monorepo (`npm install`), NPM crea enlaces simbólicos (symlinks) de `@coatlx/ui` y `@coatlx/auth` dentro de la carpeta `node_modules` de la raíz del monorepo, haciendo que estén disponibles en el bundle de Vite como paquetes npm nativos.

### Sistema de Autenticación y Flujo JWT (JSON Web Token)
La autenticación es de tipo stateless basada en JWT utilizando **Simple JWT** en el backend.

1. **Zustand Auth Store (`@coatlx/auth` - `store.ts`):** 
   El estado global de autenticación (`accessToken`, `refreshToken`, `user`, `isAuthenticated`) se gestiona en memoria con Zustand. Este almacén sincroniza automáticamente los datos en el almacenamiento del navegador (`localStorage`) a través de funciones como `login()`, `logout()` y `refreshTokens()`. La función `initialize()` se ejecuta al iniciar la aplicación para recuperar la sesión persistida.

2. **Interceptores de Axios (`api.ts`):**
   Axios gestiona las cabeceras y refrescos automáticos:
   * **Request Interceptor:** Inspecciona el estado de Zustand e inyecta la cabecera `Authorization: Bearer <accessToken>` en cada petición saliente de la API.
   * **Response Interceptor (Manejo de expiración):** Si la API responde con un estado HTTP `401 Unauthorized` (indica que el `accessToken` expiró), el interceptor:
     1. Entra en un estado de bloqueo (`isRefreshing = true`) y almacena las peticiones adicionales en una cola (`failedQueue`).
     2. Realiza una petición POST paralela al endpoint `/api/token/refresh/` enviando el `refreshToken` almacenado.
     3. Si el refresco tiene éxito, recibe un nuevo par de tokens, actualiza el almacén de Zustand y ejecuta la cola de peticiones fallidas con el nuevo token.
     4. Si el refresco falla (el `refreshToken` también expiró), realiza un `logout()` automático, limpia `localStorage` y redirige al login.

3. **Guardias de Rutas (`RouteGuards.tsx`):**
   * **`ProtectedRoute`:** Envuelve componentes privados. Valida `isAuthenticated`. Si es falso, redirige al usuario a `/login`. Opcionalmente admite la propiedad `adminOnly`, la cual valida si el usuario cuenta con los privilegios de `is_staff` o `is_superuser` para restringir secciones administrativas.
   * **`PublicRoute`:** Envuelve la página de `/login`. Si detecta que el usuario ya está autenticado, lo redirige automáticamente al Dashboard principal.

---

## 3. Sistema de Diseño, Temas Dinámicos y Tailwind CSS v4

El proyecto destaca por su capacidad de personalizar su aspecto de forma instantánea a través de CSS nativo mapeado con Tailwind.

### Temas Dinámicos basados en Variables CSS
En `apps/starter-app/src/index.css`, los esquemas de color se definen a través de selectores de atributos en el elemento raíz HTML `[data-theme="nombre-tema"]`:

```css
/* Valores predeterminados en :root */
:root {
  --theme-primary: #C8102E; /* Rojo */
  --theme-bg-page: #F0F2F5;
  ...
}

/* Modificaciones dinámicas */
[data-theme="ocean-blue"] {
  --theme-primary: #0284C7; /* Azul */
  --theme-bg-page: #F0F9FF;
  ...
}
```

Tailwind v4 mapea estas propiedades dentro de su directiva `@theme`:
```css
@theme {
  --color-brand-primary: var(--theme-primary, #C8102E);
  --color-brand-hover: var(--theme-primary-hover, #A50D24);
  ...
}
```
Esto genera automáticamente clases utilitarias de Tailwind como `bg-brand-primary` o `text-brand-primary`, cuyo color se actualiza dinámicamente en el navegador en cuanto cambia el valor de la variable `--theme-primary` en el DOM.

### Guardado y Activación del Tema
1. En **`Config.tsx`**, al seleccionar un tema, la función `handleThemeChange` guarda el ID del tema en `localStorage` (`coatlx-theme`) y actualiza el atributo del DOM: `document.documentElement.setAttribute('data-theme', themeId)`.
2. En **`App.tsx`**, un efecto `useEffect` inicializa el atributo al arrancar la aplicación leyendo la clave guardada de `localStorage`.

### Tailwind CSS v4 en Monorepos (`@source`)
Por defecto, Tailwind CSS v4 optimiza la compilación escaneando solo los archivos contenidos en el proyecto raíz (`starter-app`). Como los componentes visuales de la barra lateral, cabeceras y tablas están en `packages/ui/src/`, Tailwind no los escaneaba de forma automática.
Para solucionarlo, se utiliza la directiva `@source` en `index.css`:
```css
@source "../../../packages/ui/src/**/*.{ts,tsx}";
```
Esta directiva le indica a Tailwind que escanee recursivamente los archivos `.ts` y `.tsx` en el paquete de UI, permitiendo compilar clases estructurales críticas (como flexbox, anchos, rellenos y clases adaptativas de tamaño como `h-7`, `w-auto`, `overflow-hidden`) que de otro modo se perderían, dejando los elementos sin estilos.

---

## 4. Componentes Clave de UI (`@coatlx/ui`)

La biblioteca de UI expone 4 componentes principales:

### 1. `Header.tsx` (Cabecera)
* **Propósito:** Muestra el título de la página activa, la sección de notificaciones y la información de perfil.
* **Propiedades (Props):**
  * `title`: Título principal de la vista actual.
  * `user`: Objeto del usuario logueado.
  * `onLogout`: Callback para cerrar sesión.
  * `brandTitle` / `brandSubtitle`: Textos de branding (por defecto "CoatlX" y "Systems").
* **Avatar Dinámico:** Evalúa si el usuario posee imagen (`user.foto`). De ser así, resuelve la ruta absoluta con `getPhotoUrl(user.foto)` y la renderiza de forma recortada con `object-cover`. Si no la tiene, muestra el icono `UserIcon` de Lucide.

### 2. `Sidebar.tsx` (Barra Lateral)
* **Propósito:** Panel de navegación izquierdo colapsable que filtra opciones según permisos.
* **Privilegios:** Determina si el usuario es staff o superusuario (`isAdmin`). A través de esto, filtra las opciones de menú marcadas con `adminOnly: true` (como la gestión de usuarios y grupos).
* **Diseño Dinámico:** Aplica un reborde dinámico del tema a los elementos marcados como administrativos utilizando la clase `text-brand-primary border-brand-primary/30`. El elemento activo del enrutador React se resalta completamente mediante `bg-brand-primary text-white`.

### 3. `DataTable.tsx` (Tablas de Datos)
* **Propósito:** Presentación de información en formato tabular con soporte interactivo.
* **Propiedades (Props):**
  * `columns`: Definición de columnas basada en TanStack Table.
  * `data`: Array de datos a renderizar.
  * `searchColumn` / `searchPlaceholder`: Nombre de la columna por la que filtrar y texto del buscador.
* **Características:** Encapsula paginación (con selector de registros por página), ordenamiento interactivo de columnas a través del componente `ArrowUpDown`, y filtrado de búsqueda en tiempo real que implementa estilos del tema en sus bordes de enfoque (`focus:border-brand-primary`).

### 4. `PermissionPicker.tsx` (Selector de Permisos)
* **Propósito:** Permite asignar y visualizar permisos en el formulario de edición de roles/grupos.
* **Estructura Interna:** Agrupa los permisos de la base de datos dividiéndolos por aplicación de origen (`app_label`) y modelo (`model`). Permite desplegar y colapsar secciones, seleccionar todos los permisos de una sección específica de golpe y pintar indicadores de estado (totales seleccionados, estados intermedios con icono `Minus` en naranja). Usa la clase `border-brand-primary bg-brand-primary/5` en elementos activos.

---

## 5. Estructura del Backend (Django REST Framework)

El backend está desarrollado sobre **Django** y utiliza **Django REST Framework** para crear los Serializers y ViewSets que exponen la información en JSON.

### Distribución de Aplicaciones (`applications/`)
* **`users` (Gestión de Usuarios):** Define el modelo customizado `User` (heredando de `AbstractUser` de Django) agregando el campo `foto = models.ImageField(...)`. Contiene los serializers que procesan la carga de ficheros (avatares) mediante peticiones `multipart/form-data` y expone el endpoint `/api/profile/` (GET y PUT) para recuperar y guardar los datos personales del usuario actual.
* **`groups` (Gestión de Roles/Grupos):** Administra el modelo `Group` de Django y su asociación con los permisos (`Permission`). Expone endpoints para crear roles, modificarlos y asignar la lista de IDs de permisos asociados.
* **`admins`:** Administra configuraciones globales y los paneles clásicos del administrador de Django.
* **`passwords`:** Contiene lógica para recuperación, control de caducidad y validación de contraseñas.
* **`home`:** Maneja redirecciones generales y plantillas básicas de renderizado del lado del servidor.

### Base de Datos
* **SQLite (`db.sqlite3`):** Se utiliza como motor de base de datos relacional para el entorno local. Guarda las tablas de usuarios, roles, permisos y bitácoras del sistema.

---

## 6. Listado de Librerías y Dependencias Principales

### Stack Frontend
* **`React 19` / `Vite 7`:** Motor del framework de la UI y entorno de empaquetado/compilación ultra veloz con soporte HMR (Hot Module Replacement).
* **`Tailwind CSS v4`:** Framework de utilidades CSS con soporte nativo para variables CSS dinámicas y compilación directa integrada en Vite.
* **`Zustand`:** Biblioteca de gestión de estado global ligera, rápida y directa, ideal para centralizar la información de sesión (`useAuthStore`).
* **`Axios`:** Cliente HTTP basado en promesas con soporte completo para la inserción de interceptores de petición y respuesta.
* **`React Hook Form`:** Gestor de formularios en React centrado en rendimiento que evita renderizados innecesarios y facilita validaciones sencillas.
* **`Lucide React`:** Kit de iconos en formato SVG liviano y estéticamente consistente.
* **`@tanstack/react-query` (React Query):** Motor para el manejo de estado asíncrono (caché, sincronización de peticiones del backend, re-intentos automáticos e invalidación de consultas).
* **`@tanstack/react-table`:** Biblioteca ligera para control headless de tablas de datos, encargada de la lógica interna de ordenamiento, filtros y paginación.

### Stack Backend
* **`Django 5` / `Django REST Framework`:** Framework robusto de backend en Python y toolkit para estructurar Serializers, ViewSets y autenticaciones basadas en HTTP REST de manera organizada.
* **`django-cors-headers`:** Middleware encargado de añadir las cabeceras CORS necesarias en las respuestas HTTP para permitir peticiones externas.
* **`djangorestframework-simplejwt`:** Biblioteca estándar de autenticación JSON Web Token para Django REST Framework que provee los endpoints `/api/token/` y `/api/token/refresh/`.
* **`Pillow`:** Biblioteca de procesamiento de imágenes necesaria para que el modelo de usuarios de Django admita campos de tipo `ImageField` para cargar avatares.
