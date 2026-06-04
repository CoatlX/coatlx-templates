from .base import *
#importa todo lo de base.py
# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = True

ALLOWED_HOSTS = [
                '127.0.0.1', # Agrega la IP de tu servidor de desarrollo
                'localhost',
                ]

# Database
# https://docs.djangoproject.com/en/5.1/ref/settings/#databases

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.1/howto/static-files/

STATIC_URL = '/static/'
# Desactivamos temporalmente esta línea para forzar a Django a usar solo los archivos estáticos de las apps (como el admin).
STATICFILES_DIRS = [os.path.join(BASE_DIR, 'static')]

MEDIA_URL = '/media/'  #Crear carpeta de media
MEDIA_ROOT = os.path.join(BASE_DIR,'media')

#EMAIL SETTINGS
EMAIL_USE_TLS = True
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_HOST_USER = "coatlex@gmail.com"
EMAIL_HOST_PASSWORD = "wrce vlgj dojd byjd"
EMAIL_PORT = 587

LOGIN_REDIRECT_URL='users_app:login'

#LOGIN_URL='appInicio:login_oz'
#LOGIN_REDIRECT_URL='appInicio:login_oz'

#SESSION_EXPIRE_SECONDS = 6000
#SESSION_TIMEOUT_REDIRECT = 'appInicio:login_oz'
#SESSION_EXPIRE_AFTER_LAST_ACTIVITY = True