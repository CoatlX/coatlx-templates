# Guía Paso a Paso: Creación de la Aplicación API Backend (Django REST Framework)

Esta guía describe detalladamente los pasos y el código necesario para construir el backend API REST del proyecto CoatlX utilizando **Django REST Framework** y **Simple JWT**, basándonos en las especificaciones del archivo [SDD-Web-CoatlX.md](file:///c:/Proyectos/Python/coatlx-templates/SDD-Web-CoatlX.md). 

Cada fragmento de código incluye comentarios detallados explicando el propósito de cada clase y cada uno de sus métodos (`def`).

---

## 🛠️ Paso 1: Estructura Inicial, Entorno Virtual y Dependencias

Para iniciar el proyecto de forma estandarizada y limpia:

1. Crea la carpeta del proyecto e inicializa el entorno virtual de Python:
   ```bash
   mkdir coatlx-backend && cd coatlx-backend
   python -m venv venv
   # En Windows
   .\venv\Scripts\activate
   ```

2. Instala las dependencias necesarias indicadas en la especificación:
   ```bash
   pip install django djangorestframework djangorestframework-simplejwt django-cors-headers django-cleanup pillow
   ```

3. Crea el proyecto Django y la estructura modular para la aplicación de usuarios dentro de una carpeta llamada `applications`:
   ```bash
   django-admin startproject usuarios .
   mkdir applications
   cd applications
   python ..\manage.py startapp users
   ```

---

## ⚙️ Paso 2: Configuración Modular de Settings y Activación de la API

En [base.py](file:///c:/Proyectos/Python/coatlx-templates/coatlx-backend-boilerplate/usuarios/settings/base.py) configuramos las librerías Core, REST Framework y JWT:

```python
# usuarios/settings/base.py
from pathlib import Path
from datetime import timedelta

BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Aplicaciones instaladas
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Apps Propias
    'applications.users.apps.UsersConfig',
    
    # Terceros
    'rest_framework',
    'corsheaders',
    'django_cleanup.apps.CleanupConfig',
]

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

ROOT_URLCONF = 'usuarios.urls'
AUTH_USER_MODEL = 'users.User' # Usará nuestro modelo personalizado

# Configuración REST Framework
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
}

# Configuración Simple JWT
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=30),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'ROTATE_REFRESH_TOKENS': True,
    'AUTH_HEADER_TYPES': ('Bearer',),
}
```

---

## 👤 Paso 3: Creación del Modelo de Usuario Personalizado y su Manager

Primero creamos el archivo de managers para gestionar la creación de usuarios con los campos personalizados.

```python
# applications/users/managers.py
from django.contrib.auth.models import BaseUserManager

class UserManager(BaseUserManager):
    """
    Manager personalizado para el modelo de usuario User.
    Define la lógica de creación de usuarios regulares y administradores.
    """

    def create_user(self, username, email, password=None, **extra_fields):
        """
        Crea y guarda un usuario normal con el nombre de usuario, correo y contraseña provistos.
        """
        if not email:
            raise ValueError('El correo electrónico es obligatorio')
        email = self.normalize_email(email)
        user = self.model(username=username, email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, username, email, password=None, **extra_fields):
        """
        Crea y guarda un superusuario con permisos globales de staff y superusuario habilitados.
        """
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('El superusuario debe tener is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('El superusuario debe tener is_superuser=True.')

        return self.create_user(username, email, password, **extra_fields)
```

Posteriormente definimos el modelo de base de datos de usuarios [User](file:///c:/Proyectos/Python/coatlx-templates/coatlx-backend-boilerplate/applications/users/models.py):

```python
# applications/users/models.py
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from .managers import UserManager

class User(AbstractBaseUser, PermissionsMixin):
    """
    Representa el modelo de usuario personalizado de la base de datos.
    Hereda de PermissionsMixin para interactuar directamente con los Grupos y Permisos de Django.
    """
    GENDER_CHOICES = (
        ('M', 'Masculino'),
        ('F', 'Femenino'),
        ('O', 'Otro'),
    )
    username = models.CharField(max_length=10, unique=True)
    email = models.EmailField(unique=True)
    nombres = models.CharField(max_length=30, blank=True)
    apellidos = models.CharField(max_length=30, blank=True)
    genero = models.CharField(max_length=1, choices=GENDER_CHOICES, blank=True)
    codregistro = models.CharField(max_length=6, blank=True)
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    foto = models.ImageField(upload_to='users/', null=True, blank=True)

    # Vinculación del manager personalizado
    objects = UserManager()

    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = ['email']

    def get_short_name(self):
        """
        Devuelve el nombre corto identificador del usuario.
        """
        return self.username
    
    def get_full_name(self):
        """
        Devuelve el nombre completo del usuario concatenando nombres y apellidos.
        """
        return f"{self.nombres} {self.apellidos}"
```

---

## 📋 Paso 4: Creación de Serializadores (Serializers)

Definimos los serializadores para transformar la información relacional y de modelos a JSON en [serializers.py](file:///c:/Proyectos/Python/coatlx-templates/coatlx-backend-boilerplate/applications/users/serializers.py):

```python
# applications/users/serializers.py
from rest_framework import serializers
from django.contrib.auth.models import Group, Permission
from .models import User

class PermissionSerializer(serializers.ModelSerializer):
    """
    Serializador para representar de forma legible los permisos individuales de Django,
    incluyendo metadatos de la aplicación y el modelo de origen.
    """
    app_label = serializers.CharField(source='content_type.app_label', read_only=True)
    model = serializers.CharField(source='content_type.model', read_only=True)

    class Meta:
        model = Permission
        fields = ('id', 'name', 'codename', 'app_label', 'model')

class GroupSerializer(serializers.ModelSerializer):
    """
    Serializador para representar los grupos (roles) de Django,
    incluyendo la lista anidada de permisos que posee cada grupo.
    """
    permissions = PermissionSerializer(many=True, read_only=True)

    class Meta:
        model = Group
        fields = ('id', 'name', 'permissions')

class UserSerializer(serializers.ModelSerializer):
    """
    Serializador de lectura para exponer la información detallada del usuario al frontend,
    incluyendo una lista de los objetos de sus grupos asignados.
    """
    groups = GroupSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'nombres', 'apellidos', 'genero', 'is_staff', 'is_active', 'is_superuser', 'groups', 'foto')

class UserRegisterSerializer(serializers.ModelSerializer):
    """
    Serializador para procesar la creación y el registro inicial de nuevos usuarios.
    Mantiene la contraseña protegida mediante write_only.
    """
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'nombres', 'apellidos', 'genero')

    def create(self, validated_data):
        """
        Lógica personalizada para delegar la creación del usuario al manager y hashear la contraseña.
        """
        return User.objects.create_user(**validated_data)

class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializador para validar y actualizar los campos básicos permitidos del perfil.
    """
    class Meta:
        model = User
        fields = ('email', 'nombres', 'apellidos', 'genero', 'foto')
```

---

## 🔍 Paso 5: Vistas API para Listar y Registrar Usuarios

Definimos las vistas para el listado masivo e invitaciones en [views.py](file:///c:/Proyectos/Python/coatlx-templates/coatlx-backend-boilerplate/applications/users/views.py):

```python
# applications/users/views.py
from rest_framework.generics import ListCreateAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import Group
from .models import User
from .serializers import UserSerializer, UserRegisterSerializer

class IsAdminOrSuperuser(IsAuthenticated):
    """
    Clase de permiso personalizada. Valida que el usuario peticionario
    esté autenticado y que sea staff o superusuario.
    """
    def has_permission(self, request, view):
        """
        Determina si el usuario tiene privilegios administrativos para acceder a la vista.
        """
        if not super().has_permission(request, view):
            return False
        return bool(request.user.is_staff or request.user.is_superuser)

class UserListAPIView(ListCreateAPIView):
    """
    Vista de DRF para listar usuarios (GET) o invitar/registrar uno nuevo (POST).
    """
    permission_classes = [IsAdminOrSuperuser]
    queryset = User.objects.prefetch_related('groups').all()
    serializer_class = UserSerializer
    search_fields = ['username', 'nombres', 'apellidos', 'email']
    ordering_fields = ['username', 'nombres', 'email', 'is_staff', 'is_active']
    ordering = ['username']

    def post(self, request, *args, **kwargs):
        """
        Maneja la creación de nuevos usuarios enviándoles una invitación.
        Permite asignar roles/grupos iniciales si el peticionario es superusuario.
        """
        serializer = UserRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save(is_active=False) # Inactivo hasta confirmar correo
        
        if request.user.is_superuser:
            usuario.is_staff = bool(request.data.get('is_staff', False))
            group_ids = request.data.get('groups', [])
            if group_ids:
                usuario.groups.set(Group.objects.filter(id__in=group_ids))
            usuario.save()

        # (Aquí se dispararía la lógica para el envío del correo electrónico de confirmación)
        return Response({'message': 'Usuario invitado.', 'user': UserSerializer(usuario).data}, status=status.HTTP_201_CREATED)
```

---

## ✏️ Paso 6: Vista API para Detalle, Actualización y Desactivación de Usuarios

Añadimos la vista encargada de interactuar con un usuario individual en [views.py](file:///c:/Proyectos/Python/coatlx-templates/coatlx-backend-boilerplate/applications/users/views.py):

```python
# applications/users/views.py (continuación)
from rest_framework.views import APIView

class UserDetailAPIView(APIView):
    """
    Vista para operaciones individuales sobre un usuario específico.
    Permite consultar detalles (GET), actualizar información/grupos (PUT) y realizar borrado lógico (DELETE).
    """
    permission_classes = [IsAdminOrSuperuser]

    def _get_user(self, pk):
        """
        Método auxiliar para recuperar un usuario por su ID, pre-evaluando su relación de grupos.
        """
        try:
            return User.objects.prefetch_related('groups').get(pk=pk)
        except User.DoesNotExist:
            return None

    def get(self, request, pk):
        """
        Devuelve la información serializada del usuario seleccionado.
        """
        user = self._get_user(pk)
        if not user:
            return Response({'error': 'Usuario no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(UserSerializer(user).data)

    def put(self, request, pk):
        """
        Actualiza los datos personales, los grupos asignados y los niveles de staff/activo del usuario.
        Evita problemas de caché del prefetch volviendo a consultar al usuario de la BD antes de responder.
        """
        user = self._get_user(pk)
        if not user:
            return Response({'error': 'Usuario no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        serializer = UserUpdateSerializer(user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Actualización de relación Many-to-Many de Grupos
        group_ids = request.data.get('groups', None)
        if group_ids is not None:
            user.groups.set(Group.objects.filter(id__in=group_ids))

        # Actualización de privilegios administrativos
        if 'is_staff' in request.data and request.user.is_superuser:
            user.is_staff = bool(request.data['is_staff'])
        if 'is_active' in request.data and request.user.is_superuser:
            user.is_active = bool(request.data['is_active'])
        user.save()

        # Re-obtención del usuario para actualizar el caché relacional
        updated_user = self._get_user(pk)
        return Response({'message': 'Usuario actualizado.', 'user': UserSerializer(updated_user).data})

    def delete(self, request, pk):
        """
        Realiza un borrado lógico (Soft Delete) desactivando la cuenta del usuario.
        Impide que el administrador se desactive a sí mismo.
        """
        user = self._get_user(pk)
        if not user:
            return Response({'error': 'Usuario no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        if user.id == request.user.id:
            return Response({'error': 'No puedes desactivar tu cuenta propia.'}, status=status.HTTP_400_BAD_REQUEST)
        user.is_active = False
        user.save()
        return Response({'message': f'Usuario {user.username} desactivado correctamente.'})
```

---

## 👥 Paso 7: Vistas API para la Gestión de Grupos y Permisos de Django

Implementamos el control total sobre los roles del sistema (Grupos) y lectura de permisos:

```python
# applications/users/views.py (continuación)
from django.contrib.auth.models import Permission

class PermissionListAPIView(APIView):
    """
    Vista para listar todos los permisos cargados en la base de datos de Django.
    """
    permission_classes = [IsAdminOrSuperuser]

    def get(self, request):
        """
        Devuelve todos los permisos del sistema ordenados por aplicación, modelo y código.
        """
        perms = Permission.objects.select_related('content_type').order_by(
            'content_type__app_label', 'content_type__model', 'codename'
        )
        return Response(PermissionSerializer(perms, many=True).data)

class GroupListAPIView(APIView):
    """
    Vista para listar grupos (GET) o registrar nuevos grupos (POST).
    """
    permission_classes = [IsAdminOrSuperuser]

    def get(self, request):
        """
        Devuelve la lista de todos los grupos registrados.
        """
        groups = Group.objects.all().order_by('name')
        return Response(GroupSerializer(groups, many=True).data)

    def post(self, request):
        """
        Crea un nuevo grupo asignando opcionalmente un listado inicial de IDs de permisos.
        """
        name = request.data.get('name', '').strip()
        if not name or Group.objects.filter(name__iexact=name).exists():
            return Response({'error': 'Nombre inválido o duplicado.'}, status=status.HTTP_400_BAD_REQUEST)
        
        group = Group.objects.create(name=name)
        permission_ids = request.data.get('permissions', [])
        if permission_ids:
            group.permissions.set(Permission.objects.filter(id__in=permission_ids))
        
        return Response(GroupSerializer(group).data, status=status.HTTP_201_CREATED)

class GroupDetailAPIView(APIView):
    """
    Vista para ver detalles (GET), modificar nombre/permisos (PUT) o eliminar (DELETE) un grupo específico.
    """
    permission_classes = [IsAdminOrSuperuser]

    def get(self, request, pk):
        """
        Retorna la información y permisos detallados de un grupo.
        """
        try:
            group = Group.objects.get(pk=pk)
            return Response(GroupSerializer(group).data)
        except Group.DoesNotExist:
            return Response({'error': 'Grupo no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

    def put(self, request, pk):
        """
        Renombra el grupo y/o reconfigura la lista de permisos asignada.
        """
        try:
            group = Group.objects.get(pk=pk)
        except Group.DoesNotExist:
            return Response({'error': 'Grupo no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        
        name = request.data.get('name', '').strip()
        if name:
            group.name = name
            group.save()
        
        if 'permissions' in request.data:
            group.permissions.set(Permission.objects.filter(id__in=request.data['permissions']))
            
        return Response({'message': 'Grupo actualizado.', 'group': GroupSerializer(group).data})

    def delete(self, request, pk):
        """
        Elimina de manera física el grupo de la base de datos.
        """
        try:
            group = Group.objects.get(pk=pk)
            group.delete()
            return Response({'message': 'Grupo eliminado correctamente.'})
        except Group.DoesNotExist:
            return Response({'error': 'Grupo no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
```

---

## 🔗 Paso 8: Configuración del Enrutamiento (URLs)

Para finalizar, enlazamos los endpoints con sus respectivas vistas en [urls.py](file:///c:/Proyectos/Python/coatlx-templates/coatlx-backend-boilerplate/applications/users/urls.py):

```python
# applications/users/urls.py
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

app_name = 'users_app'

urlpatterns = [
    # Autenticación JWT
    path('api/login/', TokenObtainPairView.as_view(), name='api-login'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='api-token-refresh'),

    # Usuarios
    path('api/admin/users/', views.UserListAPIView.as_view(), name='api-admin-users'),
    path('api/admin/users/<int:pk>/', views.UserDetailAPIView.as_view(), name='api-admin-user-detail'),

    # Grupos (Roles)
    path('api/admin/groups/', views.GroupListAPIView.as_view(), name='api-admin-groups'),
    path('api/admin/groups/<int:pk>/', views.GroupDetailAPIView.as_view(), name='api-admin-group-detail'),

    # Permisos
    path('api/admin/permissions/', views.PermissionListAPIView.as_view(), name='api-admin-permissions'),
]
```

*(Nota: En el archivo `usuarios/urls.py` principal del proyecto, simplemente incluyes estas rutas usando `path('', include('applications.users.urls'))`).*
