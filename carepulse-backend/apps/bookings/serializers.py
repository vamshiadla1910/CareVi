"""Turn request JSON into checked data (input) and bookings into JSON (output)."""
import uuid
from datetime import timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import serializers

from apps.catalog.models import Service
from apps.common.validators import clean_person_name, normalize_indian_mobile

from .models import Booking
from .transitions import PATIENT_CANCELLABLE, allowed_next

MAX_DAYS_AHEAD = 180  # appointments can be booked up to about six months ahead
DUPLICATE_MESSAGE = ("You already have an open request for this patient and service on this date. "
                     "Please wait for our team to review it.")


class ServiceField(serializers.RelatedField):
    """A service from the catalogue, sent as its id or its exact name (the website form sends the name).
    Only active services are accepted."""

    default_error_messages = {"does_not_exist": "This service is not available for booking."}

    def get_queryset(self):
        return Service.objects.filter(is_active=True)

    def to_internal_value(self, value):
        text = str(value or "").strip()
        try:
            found = self.get_queryset().filter(pk=uuid.UUID(text)).first()
        except ValueError:
            found = self.get_queryset().filter(name__iexact=text).first() if text else None
        if found is None:
            self.fail("does_not_exist")
        return found

    def to_representation(self, service):
        return str(service.pk)


class BookingCreateSerializer(serializers.Serializer):
    """What the patient sends. There is deliberately no "user" field: the owner always comes from the
    signed-in account (JWT cookie), so nobody can book in someone else's name. Unknown fields are ignored."""

    patient_name = serializers.CharField(max_length=120, trim_whitespace=True)
    phone_number = serializers.CharField(max_length=20, required=False, allow_blank=True)
    service = ServiceField()
    purpose = serializers.CharField(max_length=200, trim_whitespace=True)
    appointment_date = serializers.DateField(required=False, allow_null=True)
    preferred_time = serializers.CharField(max_length=100, trim_whitespace=True)
    address = serializers.CharField(max_length=500, trim_whitespace=True)
    city = serializers.CharField(max_length=100, required=False, allow_blank=True, default="", trim_whitespace=True)
    latitude = serializers.FloatField(min_value=-90, max_value=90, required=False, allow_null=True)
    longitude = serializers.FloatField(min_value=-180, max_value=180, required=False, allow_null=True)
    care_requirements = serializers.CharField(max_length=2000, trim_whitespace=True)
    additional_notes = serializers.CharField(max_length=2000, required=False, allow_blank=True, default="")

    def validate_phone_number(self, value):
        if not value.strip():
            return ""  # empty: we use the phone number on the patient's account instead
        try:
            return normalize_indian_mobile(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages[0]) from None

    def validate_patient_name(self, value):
        try:
            value = clean_person_name(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages[0]) from None
        if len(value) < 3:
            raise serializers.ValidationError("Patient Name must be at least 3 characters.")
        return value

    def validate_appointment_date(self, value):
        if value is None:
            return None
        today = timezone.localdate()
        if value < today:
            raise serializers.ValidationError("Appointment date cannot be in the past.")
        if value > today + timedelta(days=MAX_DAYS_AHEAD):
            raise serializers.ValidationError(f"Appointments can be booked up to {MAX_DAYS_AHEAD} days ahead.")
        return value

    def validate_address(self, value):
        if len(value) < 5:
            raise serializers.ValidationError("Enter the full address.")
        return value

    def validate_care_requirements(self, value):
        if len(value) < 10:
            raise serializers.ValidationError("Describe the health problem or care needed (at least 10 characters).")
        return value

    def validate(self, data):
        if (data.get("latitude") is None) != (data.get("longitude") is None):
            raise serializers.ValidationError({"latitude": "Send both latitude and longitude, or neither."})
        for key in ("latitude", "longitude"):
            if data.get(key) is not None:
                # The map gives many decimal places; 6 (about 10 cm) is what the database keeps.
                data[key] = Decimal(str(round(data[key], 6)))

        user = self.context["request"].user
        if Booking.objects.filter(user=user, patient_name__iexact=data["patient_name"], service=data["service"],
                                  appointment_date=data.get("appointment_date"),
                                  status__in=Booking.OPEN_STATUSES).exists():
            raise serializers.ValidationError(DUPLICATE_MESSAGE)
        return data


class BookingSerializer(serializers.ModelSerializer):
    """What the API returns for a booking (to the patient who owns it, or to an admin)."""

    account_name = serializers.CharField(source="user.full_name", read_only=True)
    patient_email = serializers.EmailField(source="user.email", read_only=True)
    service_id = serializers.UUIDField(source="service.id", read_only=True)
    service_name = serializers.CharField(source="service.name", read_only=True)
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    map_url = serializers.SerializerMethodField()
    can_cancel = serializers.SerializerMethodField()
    next_statuses = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = (
            "id", "booking_reference",
            "patient_name", "account_name", "patient_email", "phone_number",
            "service_id", "service_name", "purpose",
            "appointment_date", "preferred_time",
            "address", "city", "latitude", "longitude", "map_url",
            "care_requirements", "additional_notes",
            "status", "status_label", "admin_notes",
            "can_cancel", "next_statuses",
            "created_at", "updated_at",
        )
        read_only_fields = fields

    def get_map_url(self, booking):
        """Google Maps link to the pinned location, or "" when the patient did not pin one."""
        if booking.latitude is None or booking.longitude is None:
            return ""
        return f"https://www.google.com/maps?q={booking.latitude:.6f},{booking.longitude:.6f}"

    def get_can_cancel(self, booking):
        """True when the patient may still cancel it themselves."""
        return booking.status in PATIENT_CANCELLABLE

    def get_next_statuses(self, booking):
        """Statuses an admin may move this booking to next (the admin dashboard shows these as buttons)."""
        return allowed_next(booking.status)


class BookingStatusSerializer(serializers.Serializer):
    """Admin update: a new status, a note for the patient, or both."""

    status = serializers.ChoiceField(choices=Booking.Status.choices, required=False)
    admin_notes = serializers.CharField(max_length=2000, required=False, allow_blank=True, trim_whitespace=True)

    def validate(self, data):
        if "status" not in data and "admin_notes" not in data:
            raise serializers.ValidationError("Send a new status, admin notes, or both.")
        return data

