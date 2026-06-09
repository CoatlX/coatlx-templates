from django.core.mail import send_mail
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes
from django.contrib.auth.tokens import default_token_generator
from django.template.loader import render_to_string
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.models import Group

from rest_framework.views import APIView
from rest_framework.generics import ListCreateAPIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import (
    LoginSerializer,
    UserSerializer,
    UserRegisterSerializer,
    UserUpdateSerializer,
    GroupSerializer,
    PermissionSerializer,
)
from .models import User
from .functions import code_generator
from django.contrib.auth.models import Permission


# ─── Auth ─────────────────────────────────────────────────────────────────────

class UserRegisterAPIView(APIView):
    """
    POST /api/register/
    Registra un nuevo usuario con is_active=False y envía un correo
    de verificación con un enlace de activación.
    """
    permission_classes = [AllowAny]  # Público: no requiere autenticación
    def post(self, request, *args, **kwargs):
        serializer = UserRegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        codigo = code_generator()
        usuario = serializer.save(codregistro=codigo, is_active=False)

        context = {
            'codigo': codigo,
            'nombres': usuario.nombres,
            'email': usuario.email,
            'domain': request.get_host(),
            'site_name': 'Gestión de Usuarios',
            'uid': urlsafe_base64_encode(force_bytes(usuario.pk)),
            'names': usuario.nombres,
            'token': default_token_generator.make_token(usuario),
            'protocol': 'https' if request.is_secure() else 'http',
        }
        email_body = render_to_string('users/verification_email.html', context)

        send_mail(
            subject='Correo de confirmación de registro',
            message=email_body,
            from_email='coatlex@gmail.com',
            recipient_list=[usuario.email],
            fail_silently=False,
        )

        return Response(
            {'message': 'Usuario registrado. Revisa tu correo para activar tu cuenta.'},
            status=status.HTTP_201_CREATED
        )


class AccountActivationAPIView(APIView):
    """
    GET /api/activate/<uidb64>/<token>/
    Activa la cuenta del usuario a partir del enlace enviado por correo.
    """
    permission_classes = [AllowAny]  # Público: el enlace llega por correo sin sesión
    def get(self, request, uidb64, token, *args, **kwargs):
        try:
            uid = urlsafe_base64_decode(uidb64).decode()
            user = get_user_model().objects.get(pk=uid)
        except (TypeError, ValueError, OverflowError, get_user_model().DoesNotExist):
            user = None

        if user is not None and default_token_generator.check_token(user, token):
            user.is_active = True
            user.save()
            refresh = RefreshToken.for_user(user)
            return Response(
                {
                    'message': 'Cuenta activada correctamente.',
                    'access': str(refresh.access_token),
                    'refresh': str(refresh),
                    'user': UserSerializer(user).data,
                },
                status=status.HTTP_200_OK
            )

        return Response(
            {'error': 'El enlace de activación es inválido o ha expirado.'},
            status=status.HTTP_400_BAD_REQUEST
        )



class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['email'] = user.email
        token['nombres'] = user.nombres
        token['apellidos'] = user.apellidos
        token['is_staff'] = user.is_staff
        token['is_superuser'] = user.is_superuser
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        data['message'] = 'Inicio de sesión exitoso.'
        return data


class LoginAPIView(TokenObtainPairView):
    """
    POST /api/login/
    Recibe username y password, valida credenciales y devuelve tokens de JWT.
    """
    permission_classes = [AllowAny]
    serializer_class = MyTokenObtainPairSerializer


class LogoutAPIView(APIView):
    """
    POST /api/logout/
    Cierra la sesión (lista negra del refresh token opcional).
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response(
                {'message': 'Sesión cerrada correctamente.'},
                status=status.HTTP_200_OK
            )
        except Exception:
            return Response(
                {'message': 'Sesión cerrada correctamente.'},
                status=status.HTTP_200_OK
            )



class ChangePasswordAPIView(APIView):
    """
    POST /api/change-password/
    Permite a un usuario autenticado cambiar su contraseña.
    Requiere: current_password, new_password.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')

        if not current_password or not new_password:
            return Response(
                {'error': 'Se requieren current_password y new_password.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = authenticate(username=request.user.username, password=current_password)
        if not user:
            return Response(
                {'error': 'La contraseña actual es incorrecta.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        user.set_password(new_password)
        user.save()

        # La contraseña se actualiza. En JWT, la invalidación se realiza por expiración.


        return Response(
            {'message': 'Contraseña actualizada. Por favor, inicia sesión de nuevo.'},
            status=status.HTTP_200_OK
        )


# ─── Perfil propio ────────────────────────────────────────────────────────────

class MyProfileAPIView(APIView):
    """
    GET  /api/profile/  → Devuelve los datos del usuario autenticado.
    PUT  /api/profile/  → Actualiza los datos del usuario autenticado.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        serializer = UserSerializer(request.user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, *args, **kwargs):
        serializer = UserUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()
        return Response(
            {
                'message': 'Perfil actualizado correctamente.',
                'user': UserSerializer(request.user).data,
            },
            status=status.HTTP_200_OK
        )


# ─── Administración de usuarios (solo superusuario) ───────────────────────────

class IsAdminOrSuperuser(IsAuthenticated):
    """
    Permiso: solo usuarios autenticados que además sean staff o superusuario.
    Extiende IsAuthenticated para primero verificar que el token sea válido.
    """
    def has_permission(self, request, view):
        # Primero verificar que el usuario esté autenticado (token válido)
        if not super().has_permission(request, view):
            return False
        # Luego verificar que tenga permisos de administrador
        return bool(request.user.is_staff or request.user.is_superuser)


class UserListAPIView(ListCreateAPIView):
    """
    GET  /api/admin/users/ → Devuelve la lista de usuarios paginada.
    POST /api/admin/users/ → Crea un nuevo usuario y envía invitación.
    Solo accesible para admins.
    """
    permission_classes = [IsAdminOrSuperuser]
    queryset = User.objects.prefetch_related('groups').all()
    serializer_class = UserSerializer
    search_fields = ['username', 'nombres', 'apellidos', 'email']
    ordering_fields = ['username', 'nombres', 'email', 'is_staff', 'is_active']
    ordering = ['username']

    def post(self, request, *args, **kwargs):
        serializer = UserRegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        codigo = code_generator()
        # Se crea inactivo para que confirme correo
        usuario = serializer.save(codregistro=codigo, is_active=False)

        # Si el admin que lo crea es superusuario, puede asignar roles directamente
        if request.user.is_superuser:
            usuario.is_staff = bool(request.data.get('is_staff', False))
            if 'is_superuser' in request.data:
                usuario.is_superuser = bool(request.data.get('is_superuser', False))
            
            group_ids = request.data.get('groups', [])
            if group_ids:
                from django.contrib.auth.models import Group
                groups = Group.objects.filter(id__in=group_ids)
                usuario.groups.set(groups)
            usuario.save()

        # Enviar correo de invitación
        from django.core.mail import send_mail
        from django.utils.http import urlsafe_base64_encode
        from django.utils.encoding import force_bytes
        from django.contrib.auth.tokens import default_token_generator
        from django.template.loader import render_to_string

        context = {
            'codigo': codigo,
            'nombres': usuario.nombres,
            'email': usuario.email,
            'domain': request.get_host(),
            'site_name': 'Gestión de Usuarios',
            'uid': urlsafe_base64_encode(force_bytes(usuario.pk)),
            'names': usuario.nombres,
            'token': default_token_generator.make_token(usuario),
            'protocol': 'https' if request.is_secure() else 'http',
        }
        email_body = render_to_string('users/verification_email.html', context)
        
        send_mail(
            subject='Has sido invitado al sistema',
            message=email_body,
            from_email='coatlex@gmail.com',
            recipient_list=[usuario.email],
            fail_silently=False,
        )

        return Response(
            {
                'message': 'Usuario creado. Se ha enviado un correo de activación.',
                'user': UserSerializer(usuario).data
            },
            status=status.HTTP_201_CREATED
        )


class UserDetailAPIView(APIView):
    """
    GET    /api/admin/users/<pk>/  → Detalle de un usuario.
    PUT    /api/admin/users/<pk>/  → Edita datos, rol y grupos de un usuario.
    DELETE /api/admin/users/<pk>/  → Soft delete (desactiva) a un usuario.
    """
    permission_classes = [IsAdminOrSuperuser]

    def _get_user(self, pk):
        try:
            return User.objects.prefetch_related('groups').get(pk=pk)
        except User.DoesNotExist:
            return None

    def get(self, request, pk, *args, **kwargs):
        user = self._get_user(pk)
        if not user:
            return Response({'error': 'Usuario no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = UserSerializer(user)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request, pk, *args, **kwargs):
        user = self._get_user(pk)
        if not user:
            return Response({'error': 'Usuario no encontrado.'}, status=status.HTTP_404_NOT_FOUND)

        # Actualizar campos básicos y roles
        serializer = UserUpdateSerializer(user, data=request.data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        serializer.save()

        # Actualizar grupos si se enviaron
        group_ids = request.data.get('groups', None)
        if group_ids is not None:
            groups = Group.objects.filter(id__in=group_ids)
            user.groups.set(groups)

        # Actualizar is_staff e is_active si el superusuario los envía
        if 'is_staff' in request.data and request.user.is_superuser:
            user.is_staff = bool(request.data['is_staff'])
        if 'is_active' in request.data and request.user.is_superuser:
            user.is_active = bool(request.data['is_active'])
        user.save()

        # Re-obtener el usuario para evitar el caché de prefetch y devolver la relación de grupos actualizada
        updated_user = self._get_user(pk)
        return Response(
            {
                'message': 'Usuario actualizado correctamente.',
                'user': UserSerializer(updated_user).data,
            },
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk, *args, **kwargs):
        """Soft Delete: desactiva al usuario en lugar de borrarlo de la BD."""
        user = self._get_user(pk)
        if not user:
            return Response({'error': 'Usuario no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        
        # Evitar desactivarse a sí mismo
        if user.id == request.user.id:
            return Response({'error': 'No puedes desactivar tu propia cuenta.'}, status=status.HTTP_400_BAD_REQUEST)

        user.is_active = False
        user.save()

        # Soft delete: desactiva al usuario. Las sesiones JWT activas expirarán al cabo del tiempo configurado.


        return Response(
            {'message': f'Usuario {user.username} desactivado correctamente (Soft Delete).'},
            status=status.HTTP_200_OK
        )


class PermissionListAPIView(APIView):
    """
    GET /api/admin/permissions/
    Devuelve todos los permisos disponibles en Django, ordenados por app y modelo.
    El frontend los usa para armar el selector al crear/editar grupos.
    """
    permission_classes = [IsAdminOrSuperuser]

    def get(self, request, *args, **kwargs):
        perms = (
            Permission.objects
            .select_related('content_type')
            .order_by('content_type__app_label', 'content_type__model', 'codename')
        )
        serializer = PermissionSerializer(perms, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)


class GroupListAPIView(APIView):
    """
    GET  /api/admin/groups/  → Lista todos los grupos.
    POST /api/admin/groups/  → Crea un nuevo grupo.
    """
    permission_classes = [IsAdminOrSuperuser]

    def get(self, request, *args, **kwargs):
        groups = Group.objects.all().order_by('name')
        serializer = GroupSerializer(groups, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request, *args, **kwargs):
        name = request.data.get('name', '').strip()
        if not name:
            return Response(
                {'error': 'El nombre del grupo es obligatorio.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        if Group.objects.filter(name__iexact=name).exists():
            return Response(
                {'error': f'Ya existe un grupo con el nombre "{name}".'},
                status=status.HTTP_400_BAD_REQUEST
            )
        group = Group.objects.create(name=name)

        # Asignar permisos si se enviaron
        permission_ids = request.data.get('permissions', [])
        if permission_ids:
            perms = Permission.objects.filter(id__in=permission_ids)
            group.permissions.set(perms)

        serializer = GroupSerializer(group)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class GroupDetailAPIView(APIView):
    """
    GET    /api/admin/groups/<pk>/  → Detalle del grupo.
    PUT    /api/admin/groups/<pk>/  → Renombra el grupo.
    DELETE /api/admin/groups/<pk>/  → Elimina el grupo.
    """
    permission_classes = [IsAdminOrSuperuser]

    def _get_group(self, pk):
        try:
            return Group.objects.get(pk=pk)
        except Group.DoesNotExist:
            return None

    def get(self, request, pk, *args, **kwargs):
        group = self._get_group(pk)
        if not group:
            return Response({'error': 'Grupo no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        return Response(GroupSerializer(group).data, status=status.HTTP_200_OK)

    def put(self, request, pk, *args, **kwargs):
        group = self._get_group(pk)
        if not group:
            return Response({'error': 'Grupo no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        name = request.data.get('name', '').strip()
        if not name:
            return Response({'error': 'El nombre es obligatorio.'}, status=status.HTTP_400_BAD_REQUEST)
        if Group.objects.filter(name__iexact=name).exclude(pk=pk).exists():
            return Response(
                {'error': f'Ya existe otro grupo con el nombre "{name}".'},
                status=status.HTTP_400_BAD_REQUEST
            )
        group.name = name
        group.save()

        # Actualizar permisos si se enviaron (lista de IDs)
        if 'permissions' in request.data:
            permission_ids = request.data.get('permissions', [])
            perms = Permission.objects.filter(id__in=permission_ids)
            group.permissions.set(perms)

        return Response(
            {'message': 'Grupo actualizado.', 'group': GroupSerializer(group).data},
            status=status.HTTP_200_OK
        )

    def delete(self, request, pk, *args, **kwargs):
        group = self._get_group(pk)
        if not group:
            return Response({'error': 'Grupo no encontrado.'}, status=status.HTTP_404_NOT_FOUND)
        group_name = group.name
        group.delete()
        return Response(
            {'message': f'Grupo "{group_name}" eliminado correctamente.'},
            status=status.HTTP_200_OK
        )