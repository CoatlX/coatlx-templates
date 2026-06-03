# Se importa la clase Path de pathlib, aunque luego se usa la de unipath. Es una buena práctica usar una de las dos consistentemente.
from pathlib import Path
# Importa una excepción específica de Django que se usa para indicar que una configuración es incorrecta o está ausente.
from django.core.exceptions import ImproperlyConfigured
# Importa el módulo 'json' para poder leer y decodificar archivos en formato JSON.
import json
# Importa el módulo 'os', que proporciona funciones para interactuar con el sistema operativo.
import os
from datetime import timedelta

# Define la ruta base del proyecto usando la librería estándar pathlib.
# Sube tres niveles en la estructura de directorios para llegar a la raíz del proyecto
# (desde /usuarios/settings/base.py hasta /).
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# --- Carga de Secretos ---
# Intentamos cargar secret.json para desarrollo local, pero toleramos si no existe en producción
secret = {}
try:
    with open("secret.json") as f:
        secret = json.loads(f.read())
except FileNotFoundError:
    # En producción los secretos vendrán de las variables de entorno
    pass

def get_secret(secret_name, secrets=secret):
    # 1. Intentar obtener de las variables de entorno (estándar en la nube)
    if secret_name in os.environ:
        return os.environ[secret_name]
    # 2. Intentar obtener de secret.json (desarrollo local)
    try:
        return secrets[secret_name]
    except KeyError:
        msg = "La variable de entorno o secreto %s no existe" % secret_name
        raise ImproperlyConfigured(msg)

SECRET_KEY = get_secret('SECRET_KEY')

#print(get_secret('EMAIL_HOST_PASSWORD'))
#print(get_secret('EMAIL_HOST_USER'))
# Application definition

# Define una tupla con las aplicaciones que vienen por defecto con Django.
DJANGO_APPS = (
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
)

# Define una tupla para las aplicaciones creadas específicamente para este proyecto.
LOCAL_APPS = (
    # Aquí se registra la aplicación 'users'. Es importante usar la ruta completa si está en una carpeta 'applications'.

    'applications.users.apps.UsersConfig',
    'applications.groups.apps.GroupsConfig',
    'applications.admins.apps.AdminsConfig',
    'applications.passwords.apps.PasswordsConfig',
    #'applications.home',
)

# Define una tupla para aplicaciones de terceros que se instalen (ej. Django REST Framework, Crispy Forms, etc.).
THIRD_PARTY_APPS = (
    'rest_framework',   
    'corsheaders',
    'django_cleanup.apps.CleanupConfig',
)

# Concatena las tres tuplas para formar la lista final de aplicaciones instaladas que Django utilizará.
INSTALLED_APPS = DJANGO_APPS + LOCAL_APPS + THIRD_PARTY_APPS

# Define los 'middlewares', que son capas de procesamiento para las peticiones y respuestas.
# Se ejecutan en orden para cada petición/respuesta.
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# Especifica el archivo principal de URLs del proyecto.
ROOT_URLCONF = 'usuarios.urls'

# Configuración de las plantillas (templates) HTML.
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        # Define una lista de directorios donde Django buscará plantillas a nivel de proyecto.
        # `BASE_DIR.child('templates')` construye la ruta al directorio 'templates' en la raíz del proyecto.
        'DIRS': [BASE_DIR / 'templates'],
        # Si es True, Django buscará plantillas dentro de una carpeta 'templates' en cada aplicación instalada.
        'APP_DIRS': True,
        'OPTIONS': {
            # Los 'context processors' añaden variables al contexto de todas las plantillas.
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

# Especifica la ruta al objeto de aplicación WSGI que usarán los servidores de producción.
WSGI_APPLICATION = 'usuarios.wsgi.application'


# Password validation
# Define una lista de validadores para comprobar la fortaleza de las contraseñas de los usuarios.
AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]

# Esta línea es crucial. Le dice a Django que use tu modelo personalizado 'User' en lugar del que viene por defecto.
# El formato es 'app_label.ModelName'. El app_label es 'users'.
AUTH_USER_MODEL = 'users.User'

# Internationalization
# Configuración de idioma y localización.
LANGUAGE_CODE = 'es-mx'

# Define la zona horaria para el proyecto.
TIME_ZONE = 'America/Mexico_City'

# Activa el sistema de traducción de Django.
USE_I18N = True

# Si es True, Django usará fechas y horas conscientes de la zona horaria.
USE_TZ = True

# Define los formatos en que se pueden introducir fechas en los formularios de administración.
DATE_INPUT_FORMATS = ['%d-%m-%Y']

# Default primary key field type
# Define el tipo de campo de clave primaria que Django creará automáticamente para los modelos.
# 'BigAutoField' es un entero grande, recomendado para proyectos nuevos.
DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# --- Configuración de Buscadores de Archivos Estáticos ---
# Esto le dice a Django cómo y dónde encontrar archivos estáticos.
STATICFILES_FINDERS = [
    # Primero busca en los directorios definidos en STATICFILES_DIRS (tu carpeta 'static' principal).
    'django.contrib.staticfiles.finders.FileSystemFinder',
    # Luego, busca dentro de la carpeta 'static' de cada aplicación en INSTALLED_APPS (así encuentra los del admin).
    'django.contrib.staticfiles.finders.AppDirectoriesFinder',
]

# --- Configuración para Collectstatic ---
# Directorio donde se copiarán todos los archivos estáticos para producción (y para solucionar este problema).
STATIC_ROOT = BASE_DIR / 'staticfiles'




# CORS CONFIGURATION
# Lista de orígenes que tienen permiso para acceder a la API.
# En desarrollo, permitimos el puerto por defecto de Vite (5173).
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# ─── Django REST Framework ────────────────────────────────────────────────────
REST_FRAMEWORK = {
    # JWTAuthentication: lee el header "Authorization: Bearer <key>" que envía React.
    # SessionAuthentication: mantiene compatibilidad con el admin de Django.
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
    # Por defecto, solo usuarios autenticados pueden acceder a los endpoints.
    # Las vistas públicas (login, register) pueden sobreescribir esto con AllowAny.
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    # Paginación global por defecto
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    # Habilitar filtros de búsqueda por defecto
    'DEFAULT_FILTER_BACKENDS': [
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
}

# ─── Simple JWT Configuration ────────────────────────────────────────────────
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=30),  # Configuración: 30 minutos
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': False,
    'ALGORITHM': 'HS256',
    'SIGNING_KEY': SECRET_KEY,
    'AUTH_HEADER_TYPES': ('Bearer',),
    'USER_ID_FIELD': 'id',
    'USER_ID_CLAIM': 'user_id',
}

