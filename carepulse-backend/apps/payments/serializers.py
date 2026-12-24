"""Validated payment-request input and safe payment data for the patient/admin UI."""
from decimal import Decimal

from django.utils import timezone
from rest_framework import serializers

from .models import PaymentRequest


class PaymentRequestCreateSerializer(serializers.Serializer):
    booking_reference = serializers.CharField(max_length=20)
    amount = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("1.00"))
    description = serializers.CharField(max_length=255, required=False, allow_blank=True, trim_whitespace=True)
    notes = serializers.CharField(max_length=2000, required=False, allow_blank=True, trim_whitespace=True)
    due_date = serializers.DateField(required=False, allow_null=True)

    def validate_due_date(self, value):
        if value and value < timezone.localdate():
            raise serializers.ValidationError("Payment due date cannot be in the past.")
        return value


class PaymentRequestSerializer(serializers.ModelSerializer):
    booking_reference = serializers.CharField(source="booking.booking_reference", read_only=True)
    patient_name = serializers.CharField(source="booking.patient_name", read_only=True)
    due_date = serializers.SerializerMethodField()
    requested_at = serializers.DateTimeField(source="created_at", read_only=True)

    def get_due_date(self, instance):
        if instance.due_at is None:
            return None
        return timezone.localtime(instance.due_at).date().isoformat()

    class Meta:
        model = PaymentRequest
        fields = (
            "id",
            "booking_reference",
            "patient_name",
            "amount",
            "currency",
            "description",
            "notes",
            "due_date",
            "status",
            "payment_method",
            "paid_at",
            "requested_at",
        )
        read_only_fields = fields
