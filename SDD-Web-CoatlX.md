# SDD-Web-CoatlX: Spec Driven Development (React + Django REST + GCP)
## Estándar de Desarrollo Web y Despliegue en la Nube de CoatlX

Este documento sirve como especificación definitiva de desarrollo (SDD) para proyectos web modernos en CoatlX. Define el stack de desarrollo estandarizado de la empresa, los patrones de diseño frontend/backend y la arquitectura de despliegue en Google Cloud Platform (GCP).

---

## 💻 1. Arquitectura de Software y Stack Tecnológico

La arquitectura está basada en una división clara de responsabilidades: un **Frontend SPA** (Single Page Application) moderno, reactivo y tipado, que se comunica a través de una **API REST stateless** con un **Backend de servicios** robusto con persistencia relacional.

### 🌐 Frontend (React + TypeScript + Vite)

El frontend está optimizado para velocidad, tipado estricto y una experiencia de usuario fluida con animaciones y micro-interacciones premium.

| Tecnología | Versión de Referencia | Propósito en CoatlX |
| :--- | :--- | :--- |
| **Vite** | `^8.0.0` | Herramienta de compilación y empaquetador ultrarrápido (Hot Module Replacement instantáneo). |
| **TypeScript** | `^6.0.0` | Tipado estático y robustez del código en toda la SPA. |
| **React** | `^19.0.0` | Librería core para la interfaz de usuario basada en componentes reactivos. |
| **Tailwind CSS** | `^4.0.0` (v4) | Estilado visual rápido mediante utilidades CSS modernas basadas en variables nativas. |
| **React Router DOM** | `^7.0.0` (v7) | Enrutamiento del cliente con soporte para Layouts, subrutas y guards de seguridad. |
| **Zustand** | `^5.0.0` | Gestor de estado global ligero y reactivo (ideal para Auth y estados UI globales). |
| **TanStack React Query**| `^5.0.0` | Sincronización de datos con el servidor, gestión de caché y estados asíncronos. |
| **React Hook Form** | `^7.0.0` | Gestión de formularios optimizada, validaciones eficientes y reducción de re-renders. |
| **React Hot Toast** | `^2.0.0` | Notificaciones flotantes emergentes (toasts) premium con estética adaptada. |
| **Lucide React** | `^1.0.0` | Set de iconos vectoriales consistentes y personalizables. |

#### Patrones de Diseño Recomendados en Frontend:
*   **Rutas Protegidas (Guards)**: Implementar componentes envolventes como `ProtectedRoute` y `PublicRoute` en `App.tsx` que verifiquen la presencia de tokens JWT en el almacenamiento local y controlen la expiración automática por inactividad del usuario (ej. 30 minutos).
*   **Hooks Personalizados (Custom Hooks)**: Centralizar la lógica de llamadas a la API mediante wrappers de `useQuery` y `useMutation` para mantener los componentes visuales limpios.
*   **Stores Centralizados**: Crear stores separados para la autenticación (`useAuthStore`) y variables de la interfaz gráfica (`useUIStore`) usando Zustand.
*   **Separación de Componentes**: Separar las páginas (vistas completas) de los componentes reutilizables (botones, tablas, drawers de edición).

---

### 🐍 Backend (Python + Django REST Framework)

El backend provee seguridad, validación de datos, procesamiento en lote y generación de archivos dinámicos.

| Tecnología | Versión de Referencia | Propósito en CoatlX |
| :--- | :--- | :--- |
| **Django** | `^5.1.0` | Framework web robusto basado en el patrón MVT (empleado para el ORM y seguridad). |
| **Django REST Framework (DRF)** | `^3.15.0` | Toolkit para construir APIs REST sólidas, incluyendo serializadores e inyección de políticas. |
| **Simple JWT** | `^5.3.0` | Autenticación robusta basada en JSON Web Tokens (Access y Refresh tokens). |
| **Django CORS Headers**| `^4.0.0` | Middleware para configurar el intercambio de recursos de origen cruzado (CORS). |
| **Django Cleanup** | `^9.0.0` | Eliminación automática de archivos adjuntos obsoletos en disco al borrar o actualizar registros. |
| **Openpyxl** | `^3.1.0` | Manipulación y generación dinámica de libros y hojas de cálculo de Excel. |
| **WeasyPrint** | `^63.0` | Motor de renderizado PDF de alta fidelidad basado en código HTML y hojas CSS. |
| **PyPDF2** | `^3.0.0` | Utilidad de bajo nivel para fusionar, cifrar y modificar archivos PDF. |
| **SQLite (Dev)** | Incorporado | Base de datos relacional local para agilizar las pruebas y desarrollo inicial. |

#### Patrones de Diseño Recomendados en Backend:
*   **Autenticación JWT en Endpoints**: Proteger las APIs usando la clase `IsAuthenticated` de DRF por defecto en la configuración global y heredando de `TokenObtainPairView` para personalizar el payload del token (ej. inyectar privilegios, nombre completo, foto).
*   **Seguridad CORS**: Utilizar variables de entorno para definir el origen permitido de peticiones (`CORS_ALLOWED_ORIGINS`) en producción y activar `CORS_ALLOW_ALL_ORIGINS = True` únicamente en entornos locales de desarrollo.
*   **Separación de Configuraciones**: Segmentar el archivo `settings.py` en:
    *   `settings/base.py`: Configuraciones compartidas e instaladores del framework.
    *   `settings/local.py`: Base de datos SQLite, depuración activada (`DEBUG = True`) y CORS abierto.
    *   `settings/prod.py`: Base de datos PostgreSQL de producción, almacenamiento remoto (GCS), secretos y seguridad HTTP estricta.

---

## ☁️ 2. Guía Detallada de Despliegue en Google Cloud Platform (GCP)

Para llevar esta arquitectura a producción de manera escalable, económica (con pago por uso) y segura, se utiliza la infraestructura serverless de GCP:

```mermaid
flowchart TD
    subgraph Frontend_Static["Frontend (React SPA)"]
        A[Firebase Hosting / Cloud Storage] <-->|Entrega Estática + CDN| User((Usuario))
    end

    subgraph GCP_Backend["Backend Serverless (GCP)"]
        User <-->|Peticiones HTTPS API| B[Cloud Run - Django Container]
        B <-->|Guardar/Leer Media y Estáticos| C[Cloud Storage Bucket]
        B <-->|Inyección de Secretos y Llaves| D[Secret Manager]
        B <-->|Base de Datos Relacional| E[(Cloud SQL - PostgreSQL)]
    end
```

### 📋 Prerrequisitos en GCP
1.  Crear un proyecto en [GCP Console](https://console.cloud.google.com/).
2.  Instalar e iniciar sesión con el [Google Cloud SDK (gcloud CLI)](https://cloud.google.com/sdk/docs/install) en tu máquina de desarrollo.
3.  Habilitar las APIs necesarias en el proyecto:
    ```bash
    gcloud services enable run.googleapis.com \
                           sqladmin.googleapis.com \
                           secretmanager.googleapis.com \
                           artifactregistry.googleapis.com \
                           storage.googleapis.com
    ```

---

### Paso 1: Configurar la Base de Datos (Cloud SQL)

SQLite no es viable en entornos serverless efímeros (como Cloud Run) porque el almacenamiento se destruye entre peticiones y no se comparte entre múltiples instancias del contenedor. Usamos **PostgreSQL** administrado por GCP.

1.  **Crear Instancia de Cloud SQL (PostgreSQL)**:
    ```bash
    gcloud sql instances create coatlx-db-prod \
        --database-version=POSTGRES_15 \
        --tier=db-f1-micro \
        --region=us-central1
    ```
2.  **Crear base de datos y usuario**:
    ```bash
    gcloud sql databases create oz_db --instance=coatlx-db-prod
    gcloud sql users create coatlx_admin --instance=coatlx-db-prod --password=TU_PASSWORD_SEGURO
    ```

---

### Paso 2: Administrar Credenciales con Secret Manager

Por seguridad, nunca debes subir contraseñas ni llaves API a repositorios de código. Guardaremos los secretos en GCP:

1.  **Crear los secretos requeridos**:
    *   `DJANGO_SECRET_KEY`: Llave de encriptación de Django.
    *   `DATABASE_URL`: Cadena de conexión postgresql:
        `postgres://coatlx_admin:TU_PASSWORD_SEGURO@/oz_db?host=/cloudsql/PROYECTO_ID:us-central1:coatlx-db-prod`
2.  **Crear el secreto vía consola o comando**:
    ```bash
    echo -n "TU_PASSWORD_O_LLAVE" | gcloud secrets create DJANGO_SECRET_KEY --data-file=-
    ```

---

### Paso 3: Preparar Django para Producción (GCP)

1.  **Instalar librerías de producción**:
    Asegúrate de agregar `psycopg2-binary` (controlador PostgreSQL) y `django-storages[google]` (para subir archivos estáticos y media a Google Cloud Storage) en el archivo de requerimientos de producción:
    ```text
    psycopg2-binary>=2.9.0
    django-storages[google]>=1.14.0
    ```
2.  **Configurar `settings/prod.py`**:
    ```python
    import os
    import io
    import google.auth
    from google.cloud import secretmanager

    # 1. Recuperar Ajustes Básicos
    DEBUG = False
    ALLOWED_HOSTS = ['*']  # En Cloud Run la URL se asigna dinámicamente

    # 2. Conectar a Secret Manager para obtener la Database URL y Secret Key
    # (El contenedor de Cloud Run tiene acceso a las credenciales por defecto)
    _, project_id = google.auth.default()
    client = secretmanager.SecretManagerServiceClient()
    
    def get_secret(secret_name):
        name = f"projects/{project_id}/secrets/{secret_name}/versions/latest"
        response = client.access_secret_version(request={"name": name})
        return response.payload.data.decode("UTF-8")

    SECRET_KEY = get_secret("DJANGO_SECRET_KEY")
    
    # 3. Configurar Base de Datos a través de dj_database_url
    import dj_database_url
    DATABASES = {
        'default': dj_database_url.config(
            default=get_secret("DATABASE_URL"),
            conn_max_age=600
        )
    }

    # 4. Configurar Almacenamiento Remoto de Estáticos y Media (Google Cloud Storage)
    GS_BUCKET_NAME = f"{project_id}-media-bucket"
    DEFAULT_FILE_STORAGE = 'storages.backends.gcloud.GoogleCloudStorage'
    STATICFILES_STORAGE = 'storages.backends.gcloud.GoogleCloudStorage'
    GS_DEFAULT_ACL = 'publicRead'
    ```

---

### Paso 4: Containerizar y Desplegar el Backend (Cloud Run)

1.  **Crear el archivo `Dockerfile` en el directorio `backend/`**:
    ```dockerfile
    # Usar imagen base ligera de Python
    FROM python:3.11-slim

    # Evitar escritura de bytecode y habilitar buffer directo de consola
    ENV PYTHONDONTWRITEBYTECODE=1
    ENV PYTHONUNBUFFERED=1

    # Instalar dependencias necesarias del sistema (ej: compiladores y weasyprint)
    RUN apt-get update && apt-get install -y \
        build-essential \
        libpango-1.0-0 \
        libharfbuzz0b \
        libpangoft2-1.0-0 \
        libffi-dev \
        libjpeg-dev \
        libopenjp2-7-dev \
        && rm -rf /var/lib/apt/lists/*

    WORKDIR /app

    # Instalar requerimientos
    COPY requirements/local.txt ./requirements.txt
    RUN pip install --no-cache-dir -r requirements.txt
    RUN pip install --no-cache-dir psycopg2-binary django-storages google-cloud-secret-manager dj-database-url

    # Copiar código fuente
    COPY . .

    # Exponer puerto de Cloud Run
    EXPOSE 8080

    # Comando de arranque usando Gunicorn
    CMD exec gunicorn Oz_Sistemas.wsgi:application --bind 0.0.0.0:8080 --workers 1 --threads 8 --timeout 0
    ```

2.  **Compilar y subir la imagen a GCP Artifact Registry**:
    ```bash
    # Crear repositorio en Artifact Registry
    gcloud artifacts repositories create coatlx-repo \
        --repository-format=docker \
        --location=us-central1

    # Construir y subir automáticamente usando Cloud Build
    gcloud builds submit --tag us-central1-docker.pkg.dev/PROYECTO_ID/coatlx-repo/oz-backend:latest ./backend
    ```

3.  **Desplegar el Contenedor en Cloud Run**:
    ```bash
    gcloud run deploy oz-backend \
        --image=us-central1-docker.pkg.dev/PROYECTO_ID/coatlx-repo/oz-backend:latest \
        --region=us-central1 \
        --add-cloudsql-instances=PROYECTO_ID:us-central1:coatlx-db-prod \
        --allow-unauthenticated \
        --port=8080
    ```
    *Al finalizar la ejecución, este comando te devolverá la **URL pública del backend** (por ejemplo: `https://oz-backend-xxxxx-uc.a.run.app`).*

---

### Paso 5: Compilar y Desplegar el Frontend (Firebase Hosting)

Firebase Hosting (parte de la suite de GCP) es la manera más óptima y rápida de desplegar una SPA estática debido a su CDN global integrada.

1.  **Configurar URL de producción en el Frontend**:
    Modificar el archivo `frontend/src/lib/api.ts` para que apunte a la URL entregada por Cloud Run en el paso anterior:
    ```typescript
    // frontend/src/lib/api.ts
    export const API_BASE_URL = 'https://oz-backend-xxxxx-uc.a.run.app/api/v1';
    ```

2.  **Compilar la aplicación para producción**:
    ```bash
    cd frontend
    npm install
    npm run build
    ```
    *Esto creará la carpeta `/dist` con los archivos HTML/JS/CSS optimizados.*

3.  **Instalar Firebase CLI y desplegar**:
    ```bash
    # Iniciar sesión
    firebase login

    # Inicializar Hosting en el directorio raíz del frontend
    firebase init hosting
    # Selecciona el proyecto de GCP correspondiente
    # Define la carpeta de publicación como: dist
    # Selecciona "Yes" para: Configure as a single-page app (rewrite all urls to /index.html)

    # Desplegar
    firebase deploy --only hosting
    ```
    *Esto proveerá una URL de producción (por ejemplo: `https://proyecto-id.web.app` o `https://proyecto-id.firebaseapp.com`).*

---

### Paso 6: Configurar Dominio Propio y Seguridad

1.  **Vincular Dominios**:
    Tanto en Cloud Run como en Firebase Hosting se pueden agregar dominios personalizados de la empresa (ej: `app.coatlx.com` para frontend y `api.coatlx.com` para backend) de forma gratuita incluyendo certificados SSL automáticos.
2.  **Configurar CORS definitivo**:
    En el archivo `settings/prod.py` del backend de producción, restringe las llamadas permitiendo únicamente el dominio del frontend:
    ```python
    CORS_ALLOWED_ORIGINS = [
        "https://proyecto-id.web.app",
        "https://proyecto-id.firebaseapp.com",
        "https://app.coatlx.com", # Tu dominio final
    ]
    ```
3.  **Ejecutar Migraciones y Crear Superusuario en Producción**:
    Para correr comandos dentro de un servicio serverless como Cloud Run, puedes ejecutarlos de forma remota:
    ```bash
    # Correr migraciones en producción
    gcloud run jobs create migrate-job \
        --image=us-central1-docker.pkg.dev/PROYECTO_ID/coatlx-repo/oz-backend:latest \
        --region=us-central1 \
        --command="python" \
        --args="manage.py,migrate" \
        --add-cloudsql-instances=PROYECTO_ID:us-central1:coatlx-db-prod

    gcloud run jobs execute migrate-job --region=us-central1
    ```
