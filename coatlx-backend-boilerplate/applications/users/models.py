from django.db import models
#Heredar abstract Users
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from .managers import UserManager

#Añadir esas librerías para control completo del modelo de usuarios de Django
#No olvidar añadir este modelo en base.py

# Create your models here.
"""Necesitamos crear el archivo models.py dentro de tu aplicación users y definir el modelo User.

Voy a crear este archivo por ti. Este modelo heredará de AbstractUser, 
que es una clase base de Django que ya incluye campos como username, 
first_name, last_name, email, etc
from .managers import UserManager"""

class User(AbstractBaseUser, PermissionsMixin):

    GENDER_CHOICES=(
        ('M', 'Masculino'),
        ('F','Femenino'),
        ('O', 'Otro'),
    )
    username = models.CharField(max_length=10, unique=True)
    email = models.EmailField(max_length=254)
    nombres = models.CharField(max_length=30,blank=True)
    apellidos = models.CharField(max_length=30, blank=True)
    genero  = models.CharField(max_length=1, choices=GENDER_CHOICES, blank=True)
    codregistro = models.CharField(max_length=6, blank=True)
    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    foto = models.ImageField(upload_to='users/', null=True, blank=True)


    USERNAME_FIELD = 'username'

    objects = UserManager()

    REQUIRED_FIELDS = ['email',]

    def get_short_name(self):
        return self.username
    
    def get_full_name(self):
        return self.nombres + ' ' + self.apellidos
    
    #Posibles errores, faltaría agregar en apps.py la ruta correcta de las aplicaciones

#Agregar USERNAME_FIELD = 'username', o la que sería la variable de nombre de usuario que 
# manejarías
#Antes de crear el superusuario, crear el managers.py y revisar lo demás en el archivo