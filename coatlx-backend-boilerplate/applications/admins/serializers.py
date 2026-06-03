from rest_framework import serializers
from django.contrib.auth import get_user_model

User = get_user_model()

class UserAdminSerializer(serializers.ModelSerializer):
    """
    Serializer for administrative use.
    Includes additional fields that might be useful for admins.
    """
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
            'last_login',
            'date_joined',
        )
        read_only_fields = ('last_login', 'date_joined')
