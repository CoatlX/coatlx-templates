"""
URL configuration for usuarios project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
# Importa la función 'admin' para habilitar el sitio de administración de Django.
from django.contrib import admin
# Importa 'path' para definir rutas de URL e 'include' para incluir archivos de URL de otras aplicaciones.
from django.urls import path, include
# Importa el objeto 'settings' para acceder a las configuraciones del proyecto (como DEBUG).
from django.conf import settings
# Importa la función 'static' para servir archivos estáticos y de medios durante el desarrollo.
from django.conf.urls.static import static
# Importa la vista 'JavaScriptCatalog', que genera un archivo JavaScript para las traducciones.
from django.views.i18n import JavaScriptCatalog



# 'urlpatterns' es una lista que Django recorre en orden para encontrar una coincidencia con la URL solicitada por el navegador.
urlpatterns = [
    # Define la ruta para el sitio de administración de Django. Cualquier URL que comience con 'admin/' será manejada por él.
    path('admin/', admin.site.urls),
    # Incluye las URLs de la aplicación 'home'. La ruta '' ahora apunta a HomePageView.
    path('', include('applications.home.urls')),
    # Incluye todas las URLs definidas en el archivo 'urls.py' de la aplicación 'users'.
    # La cadena vacía '' significa que las URLs de 'users' se añadirán directamente a la raíz del sitio (ej. /login/, /logout/).
    path('', include('applications.users.urls')),
    # Incluye las URLs de la aplicación 'groups' (ej. /groups/, /groups/new/).
    path('', include('applications.groups.urls')),
    # Incluye las URLs de la aplicación 'passwords' (ej. /reset-password/).
    path('', include('applications.passwords.urls')),
    # Incluye las URLs de la aplicación 'admins' (ej. /register_admin/, /user_list/).
    path('', include('applications.admins.urls')),
    # Define la ruta '/jsi18n/'. Cuando se accede a esta URL, la vista 'JavaScriptCatalog' genera y sirve
    # un archivo JavaScript que contiene las cadenas de traducción y funciones como 'interpolate'.
    # Es crucial para que los widgets del admin (como el que acabamos de arreglar) funcionen fuera del sitio de administración.
    path('jsi18n/', JavaScriptCatalog.as_view(), name='javascript-catalog'),
]

# Este bloque solo se ejecuta si el proyecto está en modo de desarrollo (settings.DEBUG es True).
if settings.DEBUG:
    # Añade a 'urlpatterns' una nueva ruta para servir los archivos de medios (archivos subidos por los usuarios).
    # Esto permite ver imágenes y otros archivos subidos en el entorno de desarrollo sin necesidad de configurar un servidor web como Nginx.
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
