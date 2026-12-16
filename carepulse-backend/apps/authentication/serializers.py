from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from apps.common.validators import clean_person_name, normalize_indian_mobile, validate_avatar_data_url
from apps.users.models import User


class PhoneField(serializers.CharField):
    """An Indian mobile number, stored as +91XXXXXXXXXX."""

    def to_internal_value(self, data):
        return normalize_indian_mobile(super().to_internal_value(data))


class PersonNameField(serializers.CharField):
    """A person's name in any script; extra spaces are removed."""

    def __init__(self, **kwargs):
        kwargs.setdefault("min_length", 3)
        kwargs.setdefault("max_length", 120)
        super().__init__(**kwargs)

    def to_internal_value(self, data):
        return clean_person_name(super().to_internal_value(data))


def check_password_rules(password, user, field="password"):
    """Django's password rules (length, common, numeric, similar to name/email/mobile)."""
    try:
        validate_password(password, user=user)
    except DjangoValidationError as exc:
        raise serializers.ValidationError({field: list(exc.messages)}) from None


class RegisterSerializer(serializers.Serializer):
    fullName = PersonNameField()
    email = serializers.EmailField(max_length=254)
    phone = PhoneField()
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    confirmPassword = serializers.CharField(write_only=True, trim_whitespace=False)
    avatar = serializers.CharField(required=False, allow_blank=True, default="",
                                   validators=[validate_avatar_data_url])

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        if attrs["password"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        candidate = User(email=attrs["email"], full_name=attrs["fullName"], phone=attrs["phone"])
        check_password_rules(attrs["password"], candidate)
        return attrs


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(max_length=254, error_messages={
        "blank": "Please enter your registered email or mobile number."})
    password = serializers.CharField(trim_whitespace=False, max_length=128)
    rememberMe = serializers.BooleanField(default=False)


def _with_aliases(data, aliases):
    """Accept the API's snake_case names as well as the website's camelCase ones."""
    if not hasattr(data, "get"):
        return data
    data = {key: data.get(key) for key in data}
    for snake, camel in aliases.items():
        if snake in data and camel not in data:
            data[camel] = data.pop(snake)
    return data


class ForgotPasswordSerializer(serializers.Serializer):
    """{"email": "..."} (or the website's {"identifier": email or mobile number})."""

    email = serializers.EmailField(max_length=254, required=False, error_messages={
        "invalid": "Enter a valid email address.", "blank": "Please enter your registered email address."})
    identifier = serializers.CharField(max_length=254, required=False, error_messages={
        "blank": "Please enter your registered email or mobile number."})

    def validate(self, attrs):
        value = (attrs.get("email") or attrs.get("identifier") or "").strip()
        if not value:
            raise serializers.ValidationError({"email": "Please enter your registered email address."})
        return {"identifier": value}


class DirectPasswordResetSerializer(serializers.Serializer):
    """Forgot password without email: registered email + new password, typed twice."""

    email = serializers.EmailField(max_length=254, error_messages={
        "blank": "Please enter your registered email address.",
        "invalid": "Enter a valid email address."})
    new_password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128, error_messages={
        "blank": "Please enter a new password."})
    confirm_password = serializers.CharField(write_only=True, trim_whitespace=False, error_messages={
        "blank": "Please confirm the new password."})

    def validate_email(self, value):
        return value.strip().lower()

    def validate(self, attrs):
        if attrs["new_password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": "Passwords do not match."})
        return attrs


class ResetPasswordSerializer(serializers.Serializer):
    """uid + token from the emailed link, and the new password twice.
    Accepts new_password / confirm_password as well as password / confirmPassword."""

    uid = serializers.CharField(max_length=64)
    token = serializers.CharField(max_length=128)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    confirmPassword = serializers.CharField(write_only=True, trim_whitespace=False)

    def to_internal_value(self, data):
        return super().to_internal_value(
            _with_aliases(data, {"new_password": "password", "confirm_password": "confirmPassword"}))

    def validate(self, attrs):
        if attrs["password"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        return attrs


class ChangePasswordSerializer(serializers.Serializer):
    """Accepts current_password / new_password / confirm_password as well as the camelCase names."""

    currentPassword = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    newPassword = serializers.CharField(write_only=True, trim_whitespace=False, max_length=128)
    confirmPassword = serializers.CharField(write_only=True, trim_whitespace=False)

    def to_internal_value(self, data):
        return super().to_internal_value(_with_aliases(data, {
            "current_password": "currentPassword", "new_password": "newPassword",
            "confirm_password": "confirmPassword"}))

    def validate(self, attrs):
        if attrs["newPassword"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        if attrs["newPassword"] == attrs["currentPassword"]:
            raise serializers.ValidationError({"newPassword": "Choose a password different from your current one."})
        return attrs
