"""Serializers for patient and admin nurse replacement flows."""
from rest_framework import serializers

from apps.common.validators import format_indian_mobile
from apps.nurses.models import account_avatar, account_field, account_name

from .models import NurseReplacementRequest


class ReplacementCreateSerializer(serializers.Serializer):
    booking_id = serializers.CharField(max_length=64)
    reason = serializers.CharField(max_length=2000, trim_whitespace=True)

    def validate_reason(self, value):
        if len(value) < 10:
            raise serializers.ValidationError("Please describe the reason (at least 10 characters).")
        return value


class ReplacementApproveSerializer(serializers.Serializer):
    new_nurse_id = serializers.CharField(max_length=64)
    admin_note = serializers.CharField(max_length=2000, required=False, allow_blank=True, default="")


class ReplacementRejectSerializer(serializers.Serializer):
    admin_note = serializers.CharField(max_length=2000, required=False, allow_blank=True, default="")


class ReplacementRequestSerializer(serializers.ModelSerializer):
    booking_id = serializers.UUIDField(source="booking.id", read_only=True)
    booking_reference = serializers.CharField(source="booking.booking_reference", read_only=True)
    service_name = serializers.CharField(source="booking.service.name", read_only=True)
    patient_name = serializers.CharField(source="booking.patient_name", read_only=True)
    patient_phone = serializers.SerializerMethodField()
    user_name = serializers.CharField(source="requested_by.full_name", read_only=True)
    current_nurse_id = serializers.UUIDField(source="current_nurse.id", read_only=True, allow_null=True)
    current_nurse_name = serializers.SerializerMethodField()
    current_nurse_photo = serializers.SerializerMethodField()
    new_nurse_id = serializers.UUIDField(source="new_nurse.id", read_only=True, allow_null=True)
    new_nurse_name = serializers.SerializerMethodField()
    new_nurse_specialization = serializers.SerializerMethodField()
    status_label = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = NurseReplacementRequest
        fields = (
            "id", "reference", "booking", "booking_id", "booking_reference", "service_name",
            "patient_name", "patient_phone", "user_name", "current_nurse_id", "current_nurse_name",
            "current_nurse_photo", "new_nurse_id", "new_nurse_name", "new_nurse_specialization",
            "reason", "status", "status_label", "admin_note", "created_at", "updated_at",
        )
        read_only_fields = fields

    def get_patient_phone(self, obj):
        return format_indian_mobile(obj.booking.phone_number)

    def get_current_nurse_name(self, obj):
        return account_name(obj.current_nurse) if obj.current_nurse else ""

    def get_current_nurse_photo(self, obj):
        return account_avatar(obj.current_nurse) if obj.current_nurse else ""

    def get_new_nurse_name(self, obj):
        return account_name(obj.new_nurse) if obj.new_nurse else ""

    def get_new_nurse_specialization(self, obj):
        return account_field(obj.new_nurse, "specialization") if obj.new_nurse else ""
