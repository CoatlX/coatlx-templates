from django.shortcuts import render
# Importa las funciones de autenticación de Django: 'authenticate' (verifica credenciales), 'login' (inicia sesión), 'logout' (cierra sesión).
from django.contrib.auth import authenticate, login, logout
# Importa Mixins de seguridad para restringir el acceso.
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
# Importa 'HttpResponseRedirect' para redirigir al usuario a otra URL.
from django.http import HttpResponseRedirect, HttpResponse
# Importa las vistas genéricas basadas en clases de Django. 'FormView' es ideal para manejar formularios. 'View' es la clase base.
from .forms import GroupForm
from django.urls import reverse_lazy
from django.contrib.auth.models import Group, Permission
from django.views.generic import (
    FormView,
    TemplateView,
    ListView,
    View,
    CreateView,
    UpdateView,
    DeleteView,
)

# ===================================================================
# VISTAS PARA LA ADMINISTRACIÓN DE GRUPOS DESDE EL FRONTEND
# ===================================================================

class SuperuserRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    """ Mixin para requerir que el usuario sea un superusuario. """
    def test_func(self):
        return self.request.user.is_superuser

class GroupListView(SuperuserRequiredMixin, ListView):
    model = Group
    template_name = 'groups/group_list.html'
    context_object_name = 'groups'

class GroupCreateView(SuperuserRequiredMixin, CreateView):
    model = Group
    form_class = GroupForm
    template_name = 'groups/group_form.html'
    success_url = reverse_lazy('groups_app:group-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Crear Nuevo Grupo'
        return context

class GroupUpdateView(SuperuserRequiredMixin, UpdateView):
    model = Group
    form_class = GroupForm
    template_name = 'groups/group_form.html'
    success_url = reverse_lazy('groups_app:group-list')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Editar Grupo'
        return context

class GroupDeleteView(SuperuserRequiredMixin, DeleteView):
    model = Group
    template_name = 'groups/group_confirm_delete.html'
    success_url = reverse_lazy('groups_app:group-list')