from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from .models import User


class PermissionSerializer(serializers.ModelSerializer):
    """Serializer para un permiso individual de Django."""
    app_label = serializers.CharField(source='content_type.app_label', read_only=True)
    model     = serializers.CharField(source='content_type.model', read_only=True)

    class Meta:
        model  = Permission
        fields = ('id', 'name', 'codename', 'app_label', 'model')


class GroupSerializer(serializers.ModelSerializer):
    """Serializer para grupos, incluyendo sus permisos asignados."""
    permissions = PermissionSerializer(many=True, read_only=True)

    class Meta:
        model  = Group
        fields = ('id', 'name', 'permissions')


class UserSerializer(serializers.ModelSerializer):
    """Serializer de solo lectura para exponer datos del usuario al frontend."""
    groups = GroupSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = (
            'id',
            'username',
            'email',
            'nombres',
            'apellidos',
            'genero',
            'is_staff',
            'is_active',
            'is_superuser',
            'groups',
            'foto',
        )


class UserRegisterSerializer(serializers.ModelSerializer):
    """
    Serializer para el registro de nuevos usuarios.
    La contraseña es write_only para que nunca se exponga en respuestas.
    """
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = (
            'username',
            'email',
            'password',
            'nombres',
            'apellidos',
            'genero',
        )

    def create(self, validated_data):
        codregistro = validated_data.pop('codregistro', '')
        is_active = validated_data.pop('is_active', False)

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            nombres=validated_data.get('nombres', ''),
            apellidos=validated_data.get('apellidos', ''),
            genero=validated_data.get('genero', ''),
            codregistro=codregistro,
        )
        user.is_active = is_active
        user.save()
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer para actualizar datos básicos de un usuario (propio o por admin).
    No permite cambiar username ni password desde aquí.
    """
    class Meta:
        model = User
        fields = (
            'email',
            'nombres',
            'apellidos',
            'genero',
            'foto',
        )


class LoginSerializer(serializers.Serializer):
    """
    Serializer para el inicio de sesión.
    Valida credenciales y retorna el objeto usuario en validated_data['user'].
    """
    username = serializers.CharField(required=True)
    password = serializers.CharField(required=True, write_only=True)

    def validate(self, data):
        username = data.get('username')
        password = data.get('password')

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            raise serializers.ValidationError(
                'El nombre de usuario o la contraseña son incorrectos.'
            )

        if not user.is_active:
            raise serializers.ValidationError(
                'Usuario no verificado. Por favor, revisa tu correo electrónico.'
            )

        authenticated_user = authenticate(username=username, password=password)
        if not authenticated_user:
            raise serializers.ValidationError(
                'El nombre de usuario o la contraseña son incorrectos.'
            )

        data['user'] = authenticated_user
        return data
