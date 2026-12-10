import re

from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.common.constants import OTPPurpose
from apps.common.validators import normalize_indian_mobile, validate_avatar_data_url
from apps.users.models import User

_NAME = re.compile(r"^[A-Za-z][A-Za-z .'-]*$")


class _PhoneField(serializers.CharField):
    def to_internal_value(self, data):
        return normalize_indian_mobile(super().to_internal_value(data))


class OTPRequestSerializer(serializers.Serializer):
    phone = _PhoneField()
    purpose = serializers.ChoiceField(choices=OTPPurpose.choices)


class OTPVerifySerializer(serializers.Serializer):
    phone = _PhoneField()
    purpose = serializers.ChoiceField(choices=OTPPurpose.choices)
    code = serializers.RegexField(r"^\d+$", error_messages={"invalid": "OTP must contain digits only."})
    rememberMe = serializers.BooleanField(default=False)

    def validate_code(self, value):
        if len(value) != settings.OTP_LENGTH:
            raise serializers.ValidationError(f"OTP must be {settings.OTP_LENGTH} digits.")
        return value


class RegisterSerializer(serializers.Serializer):
    fullName = serializers.CharField(min_length=3, max_length=120)
    email = serializers.EmailField(max_length=254)
    phone = _PhoneField()
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    confirmPassword = serializers.CharField(write_only=True, trim_whitespace=False)
    avatar = serializers.CharField(required=False, allow_blank=True, default="",
                                   validators=[validate_avatar_data_url])
    verificationToken = serializers.CharField(
        error_messages={"required": "Please verify your mobile number with the OTP first.",
                        "blank": "Please verify your mobile number with the OTP first."})

    def validate_fullName(self, value):
        value = " ".join(value.split())
        if not _NAME.match(value):
            raise serializers.ValidationError("Name may contain letters, spaces, dots, hyphens and apostrophes only.")
        return value

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        if attrs["password"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        candidate = User(email=attrs["email"], full_name=attrs["fullName"], phone=attrs["phone"])
        try:
            validate_password(attrs["password"], user=candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"password": list(exc.messages)}) from None
        return attrs


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=254, error_messages={
        "blank": "Please enter your registered email or mobile number."})
    password = serializers.CharField(trim_whitespace=False, max_length=128)
    rememberMe = serializers.BooleanField(default=False)
