"""Serializers for the Nurses app."""
from rest_framework import serializers

from apps.common.fields import PersonNameField, PhoneField
from apps.common.validators import format_indian_mobile


class NurseCreateSerializer(serializers.Serializer):
    fullName = PersonNameField()
    email = serializers.EmailField(max_length=254)
    phone = PhoneField()
    experience = serializers.CharField(max_length=20, required=False, allow_blank=True, default="")
    specialization = serializers.CharField(max_length=120)
    city = serializers.CharField(max_length=80)
    preferredShift = serializers.CharField(max_length=40, required=False, allow_blank=True, default="")
    registrationNumber = serializers.CharField(max_length=60, required=False, allow_blank=True, default="")

    def validate_email(self, value):
        return value.strip().lower()

    def validate_city(self, value):
        value = " ".join(value.split())
        if not value:
            raise serializers.ValidationError("Enter the city / location.")
        return value


class NurseSerializer(serializers.Serializer):
    """A nurse as the admin dashboard sees it."""

    id = serializers.UUIDField()
    fullName = serializers.CharField(source="full_name")
    email = serializers.EmailField()
    phone = serializers.SerializerMethodField()
    isActive = serializers.BooleanField(source="is_active")
    hasPassword = serializers.SerializerMethodField()
    joinedDate = serializers.DateTimeField(source="date_joined")
    experience = serializers.SerializerMethodField()
    specialization = serializers.SerializerMethodField()
    city = serializers.SerializerMethodField()
    preferredShift = serializers.SerializerMethodField()
    registrationNumber = serializers.SerializerMethodField()
    nurseId = serializers.SerializerMethodField()
    qualification = serializers.SerializerMethodField()

    def get_nurseId(self, obj):
        return self._profile(obj, "nurse_id") or ""

    def get_qualification(self, obj):
        return self._profile(obj, "qualification")

    def get_phone(self, obj):
        return format_indian_mobile(obj.phone)

    def get_hasPassword(self, obj):
        return obj.has_usable_password()

    def _profile(self, obj, field):
        profile = getattr(obj, "nurse_profile", None)
        return getattr(profile, field, "") if profile else ""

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
