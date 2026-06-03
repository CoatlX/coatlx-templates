from django.urls import path
from . import views
# Importa las vistas de autenticación de Django
from django.contrib.auth import views as auth_views
from django.urls import reverse_lazy

from .views import (
    UserListView, 
    UserUpdateView
)

app_name = 'admins_app'

urlpatterns = [
path('register_admin/',
     views.UserRegisterAdminView.as_view(), 
     name='register_admin'),
path('user_list/',
     views.UserListView.as_view(), 
     name='user_list'),
# URL para la edición de usuarios. <int:pk> captura el ID del usuario.
    path('user_update/<int:pk>/', 
    UserUpdateView.as_view(), 
    name='user_update'),

]