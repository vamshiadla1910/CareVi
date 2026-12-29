"""Serializers for the Nurses app."""
from rest_framework import serializers

from apps.authentication.serializers import check_password_rules
from apps.common.fields import PersonNameField, PhoneField
from apps.common.validators import format_indian_mobile
from apps.nurses.models import (
    account_email,
    account_field,
    account_name,
    account_phone,
    has_account_password,
)
from apps.users.models import User
from apps.users.serializers import AvatarField


class NurseCreateSerializer(serializers.Serializer):
    fullName = PersonNameField()
    email = serializers.EmailField(max_length=254)
    phone = PhoneField()
    experience = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    specialization = serializers.CharField(max_length=120)
    city = serializers.CharField(max_length=80)
    preferredShift = serializers.CharField(max_length=40, required=False, allow_blank=True, default="")
    registrationNumber = serializers.CharField(max_length=60, required=False, allow_blank=True, default="")
    password = serializers.CharField(write_only=True, required=False, allow_blank=True, trim_whitespace=False,
                                     max_length=128, default="")
    confirmPassword = serializers.CharField(write_only=True, required=False, allow_blank=True,
                                            trim_whitespace=False, max_length=128, default="")

    def validate_email(self, value):
        return value.strip().lower()

    def validate_city(self, value):
        value = " ".join(value.split())
        if not value:
            raise serializers.ValidationError("Enter the city / location.")
        return value

    def validate(self, attrs):
        password = attrs["password"]
        confirm_password = attrs["confirmPassword"]
        if not password and not confirm_password:
            return attrs
        if not password or not confirm_password:
            raise serializers.ValidationError({"confirmPassword": "Enter and confirm a temporary password."})
        if password != confirm_password:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        user = User(full_name=attrs["fullName"], email=attrs["email"], phone=attrs["phone"])
        check_password_rules(password, user)
        return attrs


class NurseSerializer(serializers.Serializer):
    """A nurse as the admin dashboard sees it."""

    id = serializers.UUIDField()
    name = serializers.SerializerMethodField()
    fullName = serializers.SerializerMethodField()
    email = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    avatar = serializers.SerializerMethodField()
    isActive = serializers.BooleanField(source="is_active")
    hasPassword = serializers.SerializerMethodField()
    joinedDate = serializers.DateTimeField(source="date_joined")
    experience = serializers.SerializerMethodField()
    specialization = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    preferredShift = serializers.SerializerMethodField()
    registrationNumber = serializers.SerializerMethodField()
    nurseId = serializers.SerializerMethodField()
    applicationId = serializers.SerializerMethodField()
    qualification = serializers.SerializerMethodField()

    def get_name(self, obj):
        return account_name(obj)

    def get_fullName(self, obj):
        return account_name(obj)

    def get_email(self, obj):
        return account_email(obj)

    def get_avatar(self, obj):
        return account_field(obj, "avatar")

    def get_nurseId(self, obj):
        return self._profile(obj, "nurse_id") or ""

    def get_applicationId(self, obj):
        profile = getattr(obj, "nurse_application", None)
        return str(profile.pk) if profile and not profile.is_manual else ""

    def get_qualification(self, obj):
        return self._profile(obj, "qualification")

    def get_phone(self, obj):
        return format_indian_mobile(account_phone(obj))

    def get_hasPassword(self, obj):
        return has_account_password(obj)

    def _profile(self, obj, field):
        return account_field(obj, {
            "nurse_id": "nurse_id",
            "qualification": "qualification",
            "experience": "experience",
            "specialization": "specialization",
            "city": "city",
            "preferred_shift": "preferred_shift",
            "registration_number": "registration_number",
        }[field])

    def get_experience(self, obj):
        return self._profile(obj, "experience")

    def get_specialization(self, obj):
        return self._profile(obj, "specialization")

    def get_city(self, obj):
        return self._profile(obj, "city")

    def get_preferredShift(self, obj):
        return self._profile(obj, "preferred_shift")

    def get_registrationNumber(self, obj):
        return self._profile(obj, "registration_number")


class NursePortalProfileUpdateSerializer(serializers.Serializer):
    fullName = PersonNameField(required=False)
    name = PersonNameField(required=False)
    qualification = serializers.CharField(max_length=120, required=False, allow_blank=True)
    experience = serializers.CharField(max_length=120, required=False, allow_blank=True)
    specialization = serializers.CharField(max_length=120, required=False, allow_blank=True)
    city = serializers.CharField(max_length=80, required=False, allow_blank=True)
    preferredShift = serializers.CharField(max_length=40, required=False, allow_blank=True)
    registrationNumber = serializers.CharField(max_length=60, required=False, allow_blank=True)
    avatar = AvatarField(required=False)
