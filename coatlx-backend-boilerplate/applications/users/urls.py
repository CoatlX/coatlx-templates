from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

app_name = 'users_app'

urlpatterns = [
    # ── Auth ──────────────────────────────────────────────────────────────────
    # Registro de nuevo usuario (envía correo de verificación)
    path('api/register/', views.UserRegisterAPIView.as_view(), name='api-register'),

    # Activación de cuenta desde el enlace del correo
    path('api/activate/<uidb64>/<token>/', views.AccountActivationAPIView.as_view(), name='api-activate'),

    # Inicio de sesión → devuelve tokens JWT
    path('api/login/', views.LoginAPIView.as_view(), name='api-login'),

    # Refresh JWT token
    path('api/token/refresh/', TokenRefreshView.as_view(), name='api-token-refresh'),

    # Cierre de sesión → invalida token
    path('api/logout/', views.LogoutAPIView.as_view(), name='api-logout'),


    # Cambio de contraseña (requiere autenticación)
    path('api/change-password/', views.ChangePasswordAPIView.as_view(), name='api-change-password'),

    # ── Perfil propio ─────────────────────────────────────────────────────────
    # Ver y editar el perfil del usuario autenticado
    path('api/profile/', views.MyProfileAPIView.as_view(), name='api-profile'),

    # ── Admin: Gestión de usuarios (solo staff / superusuario) ────────────────
    # Listar todos los usuarios
    path('api/admin/users/', views.UserListAPIView.as_view(), name='api-admin-users'),

    # Ver y editar un usuario específico por ID
    path('api/admin/users/<int:pk>/', views.UserDetailAPIView.as_view(), name='api-admin-user-detail'),

    # Listar todos los grupos disponibles / crear nuevo grupo
    path('api/admin/groups/', views.GroupListAPIView.as_view(), name='api-admin-groups'),

    # Ver, editar o eliminar un grupo específico
    path('api/admin/groups/<int:pk>/', views.GroupDetailAPIView.as_view(), name='api-admin-group-detail'),

    # Listar todos los permisos disponibles en Django (para asignar a grupos)
    path('api/admin/permissions/', views.PermissionListAPIView.as_view(), name='api-admin-permissions'),
]