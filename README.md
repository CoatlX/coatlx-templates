# Guía de Uso de Plantillas CoatlX

Este directorio contiene las plantillas modulares oficiales para la creación rápida y estandarizada de nuevos proyectos. 

---

## 🐍 Backend Boilerplate (`coatlx-backend-boilerplate`)

Este es un proyecto base de **Django REST Framework** ya configurado y limpio, listo para servir como el núcleo de autenticación y roles de cualquier nuevo desarrollo.

### Características:
- Modelo de usuario personalizado con envío de correo de activación de cuenta.
- Gestión de roles/grupos de usuarios en el admin y endpoints REST.
- Configuración para base de datos SQLite (desarrollo) y PostgreSQL/Supabase (producción).
- Configuración básica para despliegue en Google Cloud Run y Docker.

### Cómo iniciarlo:
1. Navega al directorio:
   ```bash
   cd coatlx-templates/coatlx-backend-boilerplate
   ```
2. Crea tu entorno virtual y actívalo:
   ```bash
   python -m venv venv
   # En Windows
   .\venv\Scripts\activate
   # En macOS/Linux
   source venv/bin/activate
   ```
3. Instala los paquetes de desarrollo local:
   ```bash
   pip install -r requirements/local.txt
   ```
4. Genera tu base de datos y ejecuta las migraciones iniciales de usuarios:
   ```bash
   python manage.py migrate
   ```
5. Crea un superusuario para acceder al panel administrativo:
   ```bash
   python manage.py createsuperuser
   ```
6. Inicia el servidor de desarrollo:
   ```bash
   python manage.py runserver
   ```

---

## ⚛️ Frontend Monorepo (`coatlx-frontend-monorepo`)

Este es un espacio de trabajo modular configurado con **npm Workspaces**. Permite compartir lógica e interfaz de usuario de forma directa y fluida entre múltiples aplicaciones.

### Estructura:
- `packages/ui`: Componentes visuales reutilizables (`Header`, `Sidebar`, `PermissionPicker`), tipados globales y utilidades de estilo.
- `packages/auth`: Cliente Axios configurado con interceptores automáticos de Token Auth y utilidades de almacenamiento.
- `apps/starter-app`: Una aplicación de ejemplo que importa y consume directamente `@coatlx/ui` y `@coatlx/auth`.

### Cómo iniciarlo:
1. Navega al directorio:
   ```bash
   cd coatlx-templates/coatlx-frontend-monorepo
   ```
2. Instala todas las dependencias del monorepositorio (enlazará automáticamente los paquetes locales de forma transparente):
   ```bash
   npm install
   ```
3. Inicia el entorno de desarrollo para el starter-app:
   ```bash
   npm run dev --workspace=starter-app
   ```
   *O para correr todo el espacio de trabajo en paralelo:*
   ```bash
   npm run dev
   ```

---

## 🚀 Cómo crear un nuevo módulo / aplicación

### En el Frontend:
1. Crea tu nueva aplicación dentro de `apps/` (ej. `apps/mi-proyecto-app/`).
2. En su `package.json`, añade las dependencias locales:
   ```json
   "dependencies": {
     "@coatlx/ui": "*",
     "@coatlx/auth": "*"
   }
   ```
3. Ejecuta `npm install` en la raíz del monorepositorio para registrar los enlaces y empieza a importar tus componentes corporativos:
   ```typescript
   import { Header, Sidebar } from '@coatlx/ui';
   import { api } from '@coatlx/auth';
   ```

### En el Backend:
1. Crea una nueva aplicación Django (ej. `python manage.py startapp inventario applications/inventario`).
2. Diseña tus modelos, serializadores y vistas.
3. Regístrala dentro de `LOCAL_APPS` en `usuarios/settings/base.py` y agrega su ruta en `usuarios/urls.py`.
