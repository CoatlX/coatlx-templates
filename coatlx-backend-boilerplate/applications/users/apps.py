# Importa la clase base AppConfig de Django, que es necesaria para crear una configuración de aplicación personalizada.
from django.apps import AppConfig


# Define una clase de configuración para la aplicación 'users'.
# Django usará esta clase para conocer los metadatos y la configuración de tu app.
# Es una buena práctica nombrar esta clase como [AppName]Config.
class UsersConfig(AppConfig):
    # Esta línea configura el tipo de campo de clave primaria (ID) que Django creará automáticamente
    # para los modelos de esta aplicación si no se especifica uno explícitamente.
    # 'BigAutoField' es un entero de 64 bits, lo que permite un número muy grande de registros.
    # Es el valor predeterminado y recomendado para nuevos proyectos de Django.
    default_auto_field = 'django.db.models.BigAutoField'

    # Esta es la configuración más importante. Le dice a Django la ruta completa en formato Python
    # para encontrar esta aplicación. Django la usa para importar modelos, vistas, etc.
    # Para que Django use esta clase de configuración, debes poner 'applications.users.apps.UsersConfig'
    # en tu lista de INSTALLED_APPS en el archivo settings.py.
    name = 'applications.users'

"""
l archivo apps.py que Django crea dentro de cada aplicación sirve para configurar 
dicha aplicación. Es el lugar donde puedes definir metadatos y comportamientos 
específicos para esa parte de tu proyecto.

Sus usos principales son:

Identificar la aplicación: A través del atributo name, Django sabe cuál es la ruta 
completa de Python para encontrar tu aplicación.
Configurar el nombre para el admin: Puedes añadir un verbose_name para que en el 
panel de administración de Django tu aplicación aparezca con un nombre más 
amigable (p. ej., "Gestión de Usuarios" en lugar de "Users").
Ejecutar código al inicio: Puedes sobrescribir el método ready() dentro de la 
clase de configuración para ejecutar código una sola vez cuando Django se inicia. 
Un uso muy común es para registrar las "señales" (signals) de tu aplicación.
Definir el tipo de clave primaria por defecto: Con default_auto_field, estableces 
qué tipo de campo de ID se usará para los modelos de la app que no definan una clave 
primaria.
Para que Django utilice esta configuración, debes registrar la ruta completa a la 
clase UsersConfig en tu archivo settings.py dentro de la lista INSTALLED_APPS, así: 
'applications.users.apps.UsersConfig'.

"""