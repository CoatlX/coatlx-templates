# En Django, un 'manager' es la interfaz a través de la cual se realizan las operaciones de consulta
# a la base de datos para un modelo. Cada modelo de Django tiene al menos un manager, y por defecto se llama `objects`.
#
# Cuando escribes `MiModelo.objects.all()`, `objects` es una instancia de un manager.
#
# Crear un manager personalizado, como `UserManager` en este archivo, te permite:
# 1.  **Añadir métodos personalizados a nivel de tabla**: Por ejemplo, `User.objects.create_user()` es un método
#     que no viene por defecto en los managers de Django, pero es esencial para crear usuarios con contraseñas hasheadas.
# 2.  **Sobrescribir el queryset inicial**: Puedes modificar el queryset base que devuelve el manager. Por ejemplo,
#     para que `User.objects.all()` solo devuelva usuarios activos (`is_active=True`).
#
# En este caso, `UserManager` hereda de `BaseUserManager` porque estamos personalizando el modelo de Usuario de Django.
# `BaseUserManager` proporciona los métodos base como `create_user` y `create_superuser`, que nosotros estamos
# sobrescribiendo para adaptarlos a nuestro modelo `User` personalizado.

# Importa la clase 'models' de Django para poder heredar de models.Manager.
from django.db import models
# Importa 'BaseUserManager' que es específico para crear managers para modelos de usuario personalizados.
from django.contrib.auth.models import BaseUserManager

# Define la clase UserManager. Hereda de BaseUserManager para obtener la funcionalidad base para manejar usuarios
# y de models.Manager para asegurar que se comporte como un manager de Django estándar.
class UserManager(BaseUserManager, models.Manager):

    # Este es un método "privado" (por convención, al empezar con '_') que contiene la lógica principal para crear cualquier tipo de usuario.
    # Recibe todos los campos necesarios para crear un usuario.
    # `**extra_fields` permite pasar campos adicionales que no están definidos explícitamente como parámetros (ej. 'nombres', 'apellidos').
    def _create_user(self, username, email, password, is_staff, is_superuser, is_active,**extra_fields):
        # Verifica si se proporcionó un email. Si no, lanza un error porque es un campo requerido.
        if not email:
            raise ValueError('El email debe ser obligatorio')
        # Normaliza el email para asegurar consistencia (por ejemplo, convierte el dominio a minúsculas).
        email = self.normalize_email(email)
        # Crea una instancia del modelo de usuario (`User`) con los datos proporcionados.
        # `self.model` se refiere al modelo al que este manager está asociado (en este caso, el modelo `User`).
        user = self.model(
            username = username,
            email = email,
            is_staff = is_staff,
            is_superuser = is_superuser,
            is_active = is_active,
            **extra_fields # Asigna cualquier campo extra que se haya pasado.
        )
        # Hashea (cifra) la contraseña antes de guardarla. NUNCA se debe guardar la contraseña en texto plano.
        user.set_password(password)
        # Guarda el objeto 'user' en la base de datos. `using=self.db` es una buena práctica para asegurar que se use la BD correcta.
        user.save(using=self.db)
        # Devuelve la instancia del usuario recién creado.
        return user

    # Este es el método que se llamará para crear un usuario regular del sistema.
    # Es un método público que simplifica la creación de usuarios estándar.
    def create_user(self, username, email, password=None, **extra_fields):
        # Llama al método `_create_user` con valores predeterminados para un usuario normal:
        # no es parte del staff (is_staff=False), no es superusuario (is_superuser=False) y no está activo por defecto (is_active=False).
        return self._create_user(username, email, password, False, False, False, **extra_fields)

    # Este es el método que Django usa cuando se ejecuta el comando `createsuperuser`.
    # Es un método público para crear un administrador.
    def create_superuser(self, username, email, password=None, **extra_fields):
        # Llama al método `_create_user` con los permisos elevados para un superusuario:
        # es staff (is_staff=True), es superusuario (is_superuser=True) y está activo (is_active=True).
        return self._create_user(username, email, password, True, True, True, **extra_fields)
    
    # Este es un método personalizado que no viene en Django. Su propósito es validar un código de registro para un usuario específico.
    def cod_validation(self, id_user, cod_registro):
        # Usa el método `filter` del manager para buscar en la base de datos un usuario
        # que tenga tanto el `id` como el `codregistro` que se pasaron como argumentos.
        # `.exists()` devuelve True si se encuentra al menos un registro que coincida, y False si no.
        if self.filter(id=id_user, codregistro=cod_registro).exists():
            # Si el usuario con ese código existe, devuelve True.
            return True
        else:
            # Si no se encuentra ninguna coincidencia, devuelve False.
            return False
    
