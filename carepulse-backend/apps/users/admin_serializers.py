from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.common.fields import PhoneField
from apps.common.validators import clean_person_name, format_indian_mobile

from .models import AdminProfile
from .serializers import AvatarField


class AdminAccountSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="full_name", read_only=True)
    fullName = serializers.CharField(source="full_name", read_only=True)
    phone = serializers.SerializerMethodField()
    joinedDate = serializers.DateTimeField(source="date_joined", format="%B %Y", read_only=True)
    clinicalDivision = serializers.CharField(source="department", read_only=True)
    role = serializers.CharField(default="admin", read_only=True)

    class Meta:
        model = AdminProfile
        fields = (
            "id", "name", "fullName", "email", "phone", "role", "avatar",
            "joinedDate", "department", "clinicalDivision", "designation",
        )
        read_only_fields = fields

    def get_phone(self, obj):
        return format_indian_mobile(obj.phone)


class AdminProfileUpdateSerializer(serializers.Serializer):
    fullName = serializers.CharField(min_length=3, max_length=120, required=False)
    email = serializers.EmailField(max_length=254, required=False)
    phone = PhoneField(required=False)
    avatar = AvatarField(required=False)
    department = serializers.CharField(max_length=120, required=False, allow_blank=True)
    designation = serializers.CharField(max_length=120, required=False, allow_blank=True)
    currentPassword = serializers.CharField(
        required=False,
        allow_blank=True,
        trim_whitespace=False,
        write_only=True,
        max_length=128,
    )

    def validate_fullName(self, value):
        try:
            return clean_person_name(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages[0]) from None

    def validate_email(self, value):
        normalized = value.strip().lower()
        exists = AdminProfile.objects.filter(email__iexact=normalized).exclude(
            pk=self.context["request"].user.pk
        ).exists()
        {
            True: lambda: (_ for _ in ()).throw(
                serializers.ValidationError("This email address is already used by another admin account.")
            ),
            False: lambda: normalized,
        }[exists]()
        return normalized

    def validate_phone(self, value):
        phone = value
        exists = AdminProfile.objects.filter(phone=phone).exclude(
            pk=self.context["request"].user.pk
        ).exists()
        {
            True: lambda: (_ for _ in ()).throw(
                serializers.ValidationError("This mobile number is already used by another admin account.")
            ),
            False: lambda: phone,
        }[exists]()
        return phone


class AdminPasswordChangeSerializer(serializers.Serializer):
    currentPassword = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    newPassword = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    confirmPassword = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        mismatch = attrs["newPassword"] != attrs["confirmPassword"]
        {
            True: lambda: (_ for _ in ()).throw(
                serializers.ValidationError({"confirmPassword": "Passwords do not match."})
            ),
            False: lambda: attrs,
        }[mismatch]()
        same_password = attrs["newPassword"] == attrs["currentPassword"]
        {
            True: lambda: (_ for _ in ()).throw(
                serializers.ValidationError(
                    {"newPassword": "Choose a password different from your current one."}
                )
            ),
            False: lambda: attrs,
        }[same_password]()
        return attrs
