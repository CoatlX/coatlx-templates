from django.shortcuts import redirect
from django.urls import reverse_lazy
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.views.generic import (
    TemplateView
)
from datetime import datetime

class FechaMixin(object):

    def get_context_data(self, **kwargs):
        context = super(FechaMixin, self).get_context_data(**kwargs)
        context['fecha'] = datetime.now()

        return context

class SuperuserRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    """ Mixin para requerir que el usuario sea un superusuario. """
    def test_func(self):
        return self.request.user.is_superuser

class HomePageView(LoginRequiredMixin, FechaMixin, TemplateView):
    template_name = 'home/index.html'
    login_url = 'users_app:login'
#Para redirigir si no está autenticado a la página de login
    def dispatch(self, request, *args, **kwargs):
        if request.user.is_authenticated:
            # Si el usuario es admin o superuser, lo redirigimos a su panel.
            if request.user.is_superuser or request.user.is_staff:
                return redirect(reverse_lazy('home_app:index_admin'))
        # Para cualquier otro caso (usuario normal autenticado o usuario no autenticado),
        # dejamos que la vista continúe su flujo normal. LoginRequiredMixin se encargará
        # de redirigir a los no autenticados a la página de login.
        return super().dispatch(request, *args, **kwargs)

class HomePageAdminView(SuperuserRequiredMixin ,   FechaMixin, TemplateView):
    template_name = 'home/index_admin.html'
#Para redirigir si no está autenticado a la página de login
    def dispatch(self, request, *args, **kwargs):
        if not request.user.is_authenticated:
            return redirect(reverse_lazy('users_app:login'))
        return super().dispatch(request, *args, **kwargs)

class TemplatePruebaMixin(FechaMixin, TemplateView):
    template_name = 'home/mixin.html'
    