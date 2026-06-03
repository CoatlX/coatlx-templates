# 📚 Guía de Implementación: Módulo de Gestión de Usuarios y Autenticación CoatlX

¡Bienvenido! Esta guía te explicará de forma muy sencilla (explicado desde cero) cómo funciona este proyecto, para qué sirve cada carpeta, y cómo puedes copiar y reutilizar esta estructura en tus futuros proyectos de software.

---

## 🏗️ 1. Entendiendo la Arquitectura (El "Cerebro" y la "Pantalla")

Este sistema está dividido en dos partes principales que se comunican entre sí a través de internet (red local en desarrollo):

1.  **El Backend (El Servidor / "El Cerebro"):** Ubicado en `coatlx-backend-boilerplate`. Está programado en Python con Django. Su trabajo es guardar los datos de forma segura en la base de datos, validar que las contraseñas sean correctas y entregar "tokens" (llaves digitales) de acceso.
2.  **El Frontend (La Aplicación / "La Pantalla"):** Ubicado en `coatlx-frontend-monorepo`. Está programado en React, TypeScript y Tailwind CSS. Su trabajo es mostrar la interfaz gráfica, el formulario de inicio de sesión, las tablas de usuarios y controlar las páginas a las que el usuario puede o no entrar.

---

## 📁 2. ¿Para qué sirve cada módulo y aplicación? (Estructura de Carpetas)

### 🐍 El Servidor: `coatlx-backend-boilerplate`

*   **`usuarios/` (Configuración Central):** Es el panel de control del servidor. Aquí se definen qué bases de datos usar, los puertos de correo y qué paquetes de seguridad activar. Se divide en:
    *   `settings/base.py`: Configuraciones que comparten todos los entornos (desarrollo y producción).
    *   `settings/local.py`: Ajustes para programar en tu computadora (usa base de datos SQLite ligera).
    *   `settings/prod.py`: Ajustes de máxima seguridad para subir a la nube en Google Cloud (GCP).
*   **`applications/` (Tus aplicaciones de Django):**
    *   `users/`: La parte más importante. Define cómo es un usuario (nombre, correo, contraseña) y maneja el registro, la activación por correo y el inicio de sesión.
    *   `groups/`: Controla los roles o departamentos (ej. "Administrador" u "Operador") y qué permisos tiene cada uno.
    *   `admins/`: Permite a los administradores listar, crear o desactivar cuentas.
    *   `passwords/`: Contiene la lógica para cuando un usuario olvida su contraseña y solicita restablecerla.
*   **`requirements.txt` / `requirements/`:** Listas de los paquetes que Django necesita para funcionar (ej. WeasyPrint para PDFs, Simple JWT para la seguridad, etc.).
*   **`setup.ps1`:** Un script automatizado para preparar todo tu backend local con un solo click.

---

### 🌐 La Aplicación Web: `coatlx-frontend-monorepo`

Este proyecto es un **Monorepositorio**. Significa que contiene una aplicación y varias librerías de soporte metidas en la misma carpeta:

*   **`apps/starter-app/` (La Aplicación Principal):**
    *   `src/pages/`: Las pantallas completas que ve el usuario (`Login.tsx`, `Dashboard.tsx`, `Users.tsx` para gestionar operadores, `Groups.tsx` para administrar roles y permisos, `Profile.tsx` para editar datos propios y `Config.tsx` para cambiar la contraseña).
    *   `src/components/RouteGuards.tsx`: Los "guardianes" de las rutas. Bloquean las páginas privadas si el usuario no ha iniciado sesión.
    *   `src/hooks/useUsers.ts`: Centraliza todas las consultas al backend de forma ordenada usando **TanStack Query** (permite refrescar tablas automáticamente, mostrar estados de carga e informar errores).
*   **`packages/auth/` (Librería de Autenticación):**
    *   `src/store.ts`: Contiene la tienda de **Zustand** (`useAuthStore`) que guarda en la memoria de la pestaña (y en el disco local del navegador) el token del usuario y sus datos de perfil.
    *   `src/api.ts`: Configura el cliente HTTP (Axios). Añade automáticamente la llave de seguridad (`Bearer <Token>`) en cada petición al backend.
*   **`packages/ui/` (Librería de Componentes Gráficos):**
    *   Contiene botones, menús de navegación (`Sidebar.tsx`), barras de herramientas (`Header.tsx`) y tablas inteligentes (`DataTable.tsx`) que se pueden reutilizar en cualquier otra aplicación.

---

## 🚀 3. ¿Cómo reutilizar estas plantillas en otro proyecto? (Paso a Paso)

Si vas a empezar un nuevo sistema y quieres heredar este módulo de usuarios completo, sigue estos pasos:

### Paso 1: Configurar tu nuevo Backend (Servidor)
1. Copia la carpeta `coatlx-backend-boilerplate` completa a la ubicación de tu nuevo proyecto.
2. Abre una terminal de PowerShell dentro de la carpeta y ejecuta el script de configuración:
   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process
   .\setup.ps1
   ```
   *Esto creará tu entorno de Python (`venv`), instalará las librerías necesarias, creará las tablas en la base de datos y cargará los grupos predeterminados ("Administrador" y "Operador").*
3. Crea tu cuenta de administrador ejecutando:
   ```bash
   python manage.py createsuperuser --settings=usuarios.settings.local
   ```
4. Enciende el servidor local:
   ```bash
   python manage.py runserver --settings=usuarios.settings.local
   ```

### Paso 2: Configurar tu nuevo Frontend (Aplicación)
1. Copia la estructura del monorepo (`coatlx-frontend-monorepo`) a tu nuevo proyecto.
2. Abre la terminal en la raíz del frontend e instala dependencias ejecutando:
   ```bash
   npm install
   ```
3. Configura la dirección del servidor backend. En el archivo `main.tsx` de tu nueva aplicación, importa y llama a `configureAuthAPI` pasándole la URL de tu backend:
   ```typescript
   import { configureAuthAPI } from '@coatlx/auth';
   
   // Esto conecta tu frontend con tu servidor de Django local o de producción
   configureAuthAPI(import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000');
   ```
4. Enciende tu frontend en modo de desarrollo:
   ```bash
   npm run dev
   ```

---

## 🔑 4. ¿Cómo funciona la seguridad? (Explicado Simple)

### 🎟️ Flujo de Tokens JWT (JSON Web Tokens)
Cuando un usuario inicia sesión (`Login.tsx`), el servidor no le da una sesión persistente en base de datos. En su lugar, le entrega dos llaves digitales temporales:
1.  **Access Token (Llave de Acceso):** Dura **30 minutos**. Se envía en cada petición (ej. al pedir la lista de usuarios) en la cabecera `Authorization: Bearer <Access Token>`.
2.  **Refresh Token (Llave de Renovación):** Dura **24 horas**. Si el Access Token expira (pasan los 30 minutos), el interceptor automático de Axios de la aplicación (`packages/auth/src/api.ts`) detecta el fallo (error `401`), le envía al servidor el Refresh Token en segundo plano, obtiene una nueva Llave de Acceso y reintenta la consulta original de forma invisible. ¡El usuario nunca nota la interrupción!

### ⏳ Auto-Desconexión por Inactividad
En `ProtectedRoute.tsx`, el frontend monitorea los eventos del usuario (si mueve el mouse, hace scroll, presiona una tecla o toca la pantalla).
*   Cada vez que hay actividad, se reinicia un temporizador de **30 minutos**.
*   Si dejas la computadora encendida y no tocas nada por 30 minutos, el temporizador expira, borra los tokens del navegador automáticamente y te redirige a la pantalla de `/login` para proteger la información.

---

## 👥 5. Gestión de Roles y Permisos (Nuevo Módulo)

El sistema ahora cuenta con un módulo completo para crear y configurar roles corporativos a nivel visual:
1.  **Vista de Grupos (`Groups.tsx`):** Muestra tarjetas interactivas de cada grupo de usuarios en la base de datos (ej. *Administrador*, *Operador*), detallando cuántos permisos tienen activos y un listado rápido de los mismos.
2.  **Selector de Permisos Visual (`PermissionPicker.tsx`):** Al crear o editar un grupo, se renderiza un árbol jerárquico que agrupa todos los permisos de Django ordenados por aplicación y modelo. Puedes marcar o desmarcar aplicaciones completas o permisos individuales (ej. `add_user`, `change_user`) haciendo un solo click.
3.  **Sincronización:** Cuando creas o modificas un grupo, la información se sincroniza instantáneamente mediante TanStack Query y se refleja en los formularios de edición de usuarios (permitiendo asignar los nuevos roles a cualquier operador del sistema).

