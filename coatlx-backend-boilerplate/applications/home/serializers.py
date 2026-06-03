from rest_framework import serializers

class SiteInfoSerializer(serializers.Serializer):
    """
    Example serializer for general site information.
    """
    name = serializers.CharField(max_length=100)
    current_time = serializers.DateTimeField()
    is_authenticated = serializers.BooleanField()
