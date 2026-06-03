from rest_framework import serializers

class PasswordResetSerializer(serializers.Serializer):
    """
    Serializer to handle password reset requests by email.
    """
    email = serializers.EmailField()

    def validate_email(self, value):
        from applications.users.models import User
        if not User.objects.filter(email=value).exists():
            raise serializers.ValidationError("No user found with this email addresses.")
        return value

class ChangePasswordSerializer(serializers.Serializer):
    """
    Serializer to handle changing the current user's password.
    """
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)
    confirm_password = serializers.CharField(required=True)

    def validate(self, attrs):
        if attrs['new_password'] != attrs['confirm_password']:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs
