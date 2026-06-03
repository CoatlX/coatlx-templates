from django.urls import path
from . import views
# Importa las vistas de autenticación de Django
from django.contrib.auth import views as auth_views
from django.urls import reverse_lazy
from django.contrib.auth.decorators import login_required


app_name = 'passwords_app'

urlpatterns = [
        # --- INICIO: URLs PARA RESETEO DE CONTRASEÑA ---
    # 1. Vista para solicitar el reseteo (donde el usuario ingresa su email)
    path('password_reset/', 
        views.CustomPasswordResetView.as_view(), 
        name='password_reset'),
    # 2. Vista de confirmación de que el email ha sido enviado
    path('password_reset/done/', 
        login_required(auth_views.PasswordResetDoneView.as_view(
            template_name='passwords/password_reset_done.html', # Plantilla que crearemos
            # URL de éxito correcta
        )), 
        name='password_reset_done'),

    # 3. Vista que procesa el enlace del email y muestra el formulario para la nueva contraseña
    path('reset/<uidb64>/<token>/', 
        auth_views.PasswordResetConfirmView.as_view(
            template_name='passwords/password_reset_confirm.html', # Plantilla que crearemos
            success_url=reverse_lazy('passwords_app:password_reset_complete') # URL de éxito correcta
        ), 
        name='password_reset_confirm'),

    # 4. Vista de confirmación de que la contraseña ha sido cambiada con éxito
    path('reset/done/', 
        auth_views.PasswordResetCompleteView.as_view(
            template_name='passwords/password_reset_complete.html' # Plantilla que crearemos
        ), 
        name='password_reset_complete'),
]