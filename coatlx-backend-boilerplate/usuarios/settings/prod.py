import os
import google.auth
from google.cloud import secretmanager
import dj_database_url
from .base import *

# 1. Recuperar Ajustes Básicos
DEBUG = os.environ.get('DEBUG', 'False').lower() == 'true'
ALLOWED_HOSTS = ['*']  # En Cloud Run la URL se asigna dinámicamente

# 2. Conectar a Secret Manager para obtener la Database URL y Secret Key
# (El contenedor de Cloud Run tiene acceso a las credenciales por defecto)
try:
    _, project_id = google.auth.default()
    client = secretmanager.SecretManagerServiceClient()

    def get_secret(secret_name):
        name = f"projects/{project_id}/secrets/{secret_name}/versions/latest"
        response = client.access_secret_version(request={"name": name})
        return response.payload.data.decode("UTF-8")

    SECRET_KEY = get_secret("DJANGO_SECRET_KEY")
    DATABASE_URL = get_secret("DATABASE_URL")
except Exception:
    # Fallback para pruebas locales en modo producción
    SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", SECRET_KEY)
    DATABASE_URL = os.environ.get("DATABASE_URL", "sqlite:///" + os.path.join(BASE_DIR, 'db.sqlite3'))

# 3. Configurar Base de Datos a través de dj_database_url
DATABASES = {
    'default': dj_database_url.config(
        default=DATABASE_URL,
        conn_max_age=600
    )
}

# 4. Configurar Almacenamiento Remoto de Estáticos y Media (Google Cloud Storage)
try:
    _, project_id = google.auth.default()
    GS_BUCKET_NAME = f"{project_id}-media-bucket"
    DEFAULT_FILE_STORAGE = 'storages.backends.gcloud.GoogleCloudStorage'
    STATICFILES_STORAGE = 'storages.backends.gcloud.GoogleCloudStorage'
    GS_DEFAULT_ACL = 'publicRead'
except Exception:
    # Fallback local/Supabase en producción alternativo
    STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
    STATIC_URL = '/static/'
    MEDIA_URL = '/media/'
    MEDIA_ROOT = os.path.join(BASE_DIR, 'media')
    
    if 'django.middleware.security.SecurityMiddleware' in MIDDLEWARE:
        index = MIDDLEWARE.index('django.middleware.security.SecurityMiddleware')
        MIDDLEWARE.insert(index + 1, 'whitenoise.middleware.WhiteNoiseMiddleware')
    STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'

# 5. Configurar CORS definitivo en producción
cors_origins_env = os.environ.get('CORS_ALLOWED_ORIGINS', '')
if cors_origins_env:
    CORS_ALLOWED_ORIGINS = cors_origins_env.split(',')
    CORS_ALLOW_ALL_ORIGINS = False
else:
    CORS_ALLOW_ALL_ORIGINS = True  # Para facilitar la comunicación inicial con Firebase Hosting

# 6. CONFIGURACIÓN DE CORREO EN PRODUCCIÓN
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_USE_TLS = os.environ.get('EMAIL_USE_TLS', 'True').lower() == 'true'
EMAIL_HOST = os.environ.get('EMAIL_HOST', 'smtp.gmail.com')
EMAIL_HOST_USER = os.environ.get('EMAIL_HOST_USER', 'coatlex@gmail.com')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_HOST_PASSWORD', 'wrce vlgj dojd byjd')
EMAIL_PORT = int(os.environ.get('EMAIL_PORT', 587))
