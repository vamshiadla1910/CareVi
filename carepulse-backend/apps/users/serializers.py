from rest_framework import serializers

from apps.common.validators import clean_person_name, format_indian_mobile, validate_avatar_data_url

from .models import User


class UserSerializer(serializers.ModelSerializer):
    """The signed-in user as the website sees it (camelCase, like the frontend)."""

    name = serializers.CharField(source="full_name", read_only=True)
    fullName = serializers.CharField(source="full_name", read_only=True)
    phone = serializers.SerializerMethodField()
    joinedDate = serializers.DateTimeField(source="date_joined", format="%B %Y", read_only=True)

    class Meta:
        model = User
        fields = ["id", "name", "fullName", "email", "phone", "role", "avatar", "joinedDate"]
        read_only_fields = fields

    def get_phone(self, obj):
        return format_indian_mobile(obj.phone)


class ProfileUpdateSerializer(serializers.Serializer):
    """Fields a user may change. Email and mobile changes are not allowed here."""

    fullName = serializers.CharField(min_length=3, max_length=120, required=False)
    avatar = serializers.CharField(allow_blank=True, required=False, validators=[validate_avatar_data_url])

    def validate_fullName(self, value):
        return clean_person_name(value)
