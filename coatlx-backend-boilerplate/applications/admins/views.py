from django.shortcuts import render
from django.urls import reverse_lazy, reverse
from django.views.generic import CreateView, ListView, UpdateView, DeleteView
from applications.users.forms import UserRegisterForm
from applications.users.views import User
# Importa la función para obtener el modelo de usuario activo en el proyecto.
from django.contrib.auth import get_user_model
from applications.admins.forms import UserRegisterAdminForm, UserUpdateForm
from django import forms
from django.contrib.auth.models import Group
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin


# Create your views here.

class SuperuserRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    """ Mixin para requerir que el usuario sea un superusuario. """
    def test_func(self):
        return self.request.user.is_superuser

class UserRegisterAdminView(SuperuserRequiredMixin, CreateView):
    # Usamos get_user_model() para asegurarnos de que estamos usando nuestro modelo personalizado.
    model = get_user_model()
    template_name = "admins/register_admin.html"  # Asegúrate de que esta es tu plantilla
    form_class = UserRegisterAdminForm
    # Redirigir a una lista de usuarios sería más útil para un admin.
    # Asumiendo que tienes una URL con name='user_list' en tu app 'users_app'.
    success_url = reverse_lazy('admins_app:user_list') # Cambia esto a la URL deseada
    login_url = reverse_lazy('users_app:login')

class UserListView(SuperuserRequiredMixin, ListView):
    # Usamos get_user_model() para asegurarnos de que estamos usando nuestro modelo personalizado.
    model = get_user_model()
    template_name = "admins/user_list.html"
    form_class = UserRegisterAdminForm
    success_url = reverse_lazy('admins_app:user_list')
    login_url = reverse_lazy('users_app:login')

class UserUpdateView(SuperuserRequiredMixin, UpdateView):
    """
    Vista para actualizar los datos de un usuario.
    """
    model = User
    form_class = UserUpdateForm
    template_name = 'admins/user_update.html'
    success_url = reverse_lazy('admins_app:user_list')

    def form_valid(self, form):
        # Lógica extra si es necesaria antes de guardar
        return super().form_valid(form)
