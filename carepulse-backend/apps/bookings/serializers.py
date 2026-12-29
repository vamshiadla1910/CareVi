"""Turn request JSON into checked data (input) and bookings into JSON (output)."""
from datetime import timedelta
from decimal import Decimal

from django.core.exceptions import ValidationError as DjangoValidationError
from django.urls import reverse
from django.utils import timezone
from rest_framework import serializers

from apps.catalog.serializers import ServiceField
from apps.common.constants import Role
from apps.common.validators import (
    clean_person_name,
    format_indian_mobile,
    normalize_indian_mobile,
    validate_image_upload,
)
from apps.nurses.models import account_field, account_name, account_phone
from apps.payments.models import PaymentRequest
from apps.payments.serializers import PaymentRequestSerializer

from .models import Booking, NurseAssignment, Visit
from .transitions import PATIENT_CANCELLABLE, allowed_next

MAX_DAYS_AHEAD = 180  # appointments can be booked up to about six months ahead
DUPLICATE_MESSAGE = ("You already have an open request for this patient and service on this date. "
                     "Please wait for our team to review it.")


class BookingCreateSerializer(serializers.Serializer):
    """What the patient sends. There is deliberately no "user" field: the owner always comes from the
    signed-in account (JWT cookie), so nobody can book in someone else's name. Unknown fields are ignored."""

    patient_name = serializers.CharField(max_length=120, trim_whitespace=True)
    phone_number = serializers.CharField(max_length=20, required=False, allow_blank=True)
    service = ServiceField(error_messages={"does_not_exist": "This service is not available for booking."})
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
    payment_request = serializers.SerializerMethodField()
    patient_user_id = serializers.UUIDField(source="user.id", read_only=True)
    patient_code = serializers.SerializerMethodField()
    nurse_id = serializers.SerializerMethodField()
    nurse_name = serializers.SerializerMethodField()
    nurse_staff_id = serializers.SerializerMethodField()
    nurse_phone = serializers.SerializerMethodField()
    nurse_photo = serializers.SerializerMethodField()
    nurse_specialization = serializers.SerializerMethodField()
    nurse_qualification = serializers.SerializerMethodField()
    nurse_experience = serializers.SerializerMethodField()
    nurse_preferred_shift = serializers.SerializerMethodField()
    assigned_at = serializers.SerializerMethodField()
    nurse_assignment_status = serializers.SerializerMethodField()
    visit_status = serializers.SerializerMethodField()
    latest_visit = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = (
            "id", "booking_reference", "patient_user_id", "patient_code",
            "patient_name", "account_name", "patient_email", "phone_number",
            "service_id", "service_name", "purpose",
            "appointment_date", "preferred_time",
            "address", "city", "latitude", "longitude", "map_url",
            "care_requirements", "additional_notes",
            "status", "status_label", "admin_notes",
            "can_cancel", "next_statuses",
            "payment_request",
            "nurse_id", "nurse_name", "nurse_staff_id", "nurse_phone", "nurse_specialization",
            "nurse_photo",
            "nurse_qualification", "nurse_experience", "nurse_preferred_shift", "assigned_at",
            "nurse_assignment_status",
            "visit_status", "latest_visit",
            "created_at", "updated_at",
        )
        read_only_fields = fields

    def get_map_url(self, booking):
        """Google Maps link to the pinned location, or "" when the patient did not pin one."""
        if booking.latitude is None or booking.longitude is None:
            return ""
        return f"https://www.google.com/maps?q={booking.latitude:.6f},{booking.longitude:.6f}"

    def get_patient_code(self, booking):
        return f"PT-{str(booking.user_id).replace('-', '')[:6].upper()}"

    def get_can_cancel(self, booking):
        """True when the patient may still cancel it themselves."""
        return booking.status in PATIENT_CANCELLABLE

    def get_next_statuses(self, booking):
        """Statuses an admin may move this booking to next (the admin dashboard shows these as buttons)."""
        return allowed_next(booking.status)

    def get_payment_request(self, booking):
        try:
            payment_request = booking.payment_request
        except PaymentRequest.DoesNotExist:
            return None
        return PaymentRequestSerializer(payment_request).data

    def _visible_nurse(self, booking):
        if not booking.nurse_id:
            return None
        request = self.context.get("request")
        if request and getattr(request.user, "role", None) == Role.ADMIN:
            return booking.nurse
        if any(
            assignment.nurse_id == booking.nurse_id
            and assignment.is_active
            and assignment.status == NurseAssignment.Status.ACCEPTED
            for assignment in booking.nurse_assignments.all()
        ):
            return booking.nurse
        return None

    def _nurse_profile(self, booking):
        nurse = self._visible_nurse(booking)
        return nurse.nurse_credentials if nurse else None

    def get_nurse_name(self, booking):
        nurse = self._visible_nurse(booking)
        return account_name(nurse) if nurse else ""

    def get_nurse_staff_id(self, booking):
        profile = self._nurse_profile(booking)
        return (profile.nurse_id or "") if profile else ""

    def get_nurse_phone(self, booking):
        nurse = self._visible_nurse(booking)
        return format_indian_mobile(account_phone(nurse)) if nurse else ""

    def get_nurse_id(self, booking):
        nurse = self._visible_nurse(booking)
        return str(nurse.pk) if nurse else None

    def get_nurse_photo(self, booking):
        nurse = self._visible_nurse(booking)
        return account_field(nurse, "avatar") if nurse else ""

    def get_assigned_at(self, booking):
        assigned_at = booking.assigned_at if self._visible_nurse(booking) else None
        return assigned_at.isoformat() if assigned_at else None

    def get_nurse_specialization(self, booking):
        profile = self._nurse_profile(booking)
        return profile.specialization if profile else ""

    def get_nurse_qualification(self, booking):
        profile = self._nurse_profile(booking)
        return profile.qualification if profile else ""

    def get_nurse_experience(self, booking):
        profile = self._nurse_profile(booking)
        return profile.experience if profile else ""

    def get_nurse_preferred_shift(self, booking):
        profile = self._nurse_profile(booking)
        return profile.preferred_shift if profile else ""

    def get_nurse_assignment_status(self, booking):
        assignments = booking.nurse_assignments.all()
        return assignments[0].status if assignments else None

    def get_visit_status(self, booking):
        visit = next(iter(booking.visits.all()), None)
        return visit.status if visit else Visit.Status.NOT_STARTED

    def get_latest_visit(self, booking):
        visit = next(iter(booking.visits.all()), None)
        return VisitSerializer(visit, context=self.context).data if visit else None


class NurseAssignmentRequestSerializer(serializers.ModelSerializer):
    booking = serializers.SerializerMethodField()
    nurse_name = serializers.SerializerMethodField()

    class Meta:
        model = NurseAssignment
        fields = ("id", "status", "assigned_at", "nurse_name", "booking")
        read_only_fields = fields

    def get_booking(self, assignment):
        return BookingSerializer(assignment.booking, context=self.context).data

    def get_nurse_name(self, assignment):
        return account_name(assignment.nurse)


class NurseAssignmentDecisionSerializer(serializers.Serializer):
    decision = serializers.ChoiceField(
        choices=(NurseAssignment.Status.ACCEPTED, NurseAssignment.Status.REJECTED)
    )


class VisitSerializer(serializers.ModelSerializer):
    booking_id = serializers.UUIDField(source="booking.id", read_only=True)
    booking_reference = serializers.CharField(source="booking.booking_reference", read_only=True)
    patient_name = serializers.CharField(source="booking.patient_name", read_only=True)
    service_name = serializers.CharField(source="booking.service.name", read_only=True)
    nurse_id = serializers.UUIDField(source="nurse.id", read_only=True)
    nurse_name = serializers.SerializerMethodField()
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    duration_seconds = serializers.SerializerMethodField()
    duration = serializers.SerializerMethodField()
    start_selfie = serializers.SerializerMethodField()
    end_selfie = serializers.SerializerMethodField()
    end_photo = serializers.SerializerMethodField()

    class Meta:
        model = Visit
        fields = (
            "id", "booking", "booking_id", "booking_reference", "patient_name", "service_name",
            "nurse_id", "nurse_name", "status", "status_label",
            "started_at", "ended_at", "duration_seconds", "duration",
            "start_selfie", "end_selfie", "end_photo", "notes", "created_at", "updated_at",
        )
        read_only_fields = fields

    def get_duration_seconds(self, visit):
        if not visit.started_at:
            return None
        end = visit.ended_at or timezone.now()
        return max(0, int((end - visit.started_at).total_seconds()))

    def get_nurse_name(self, visit):
        return account_name(visit.nurse)

    def get_duration(self, visit):
        seconds = self.get_duration_seconds(visit)
        if seconds is None or visit.ended_at is None:
            return ""
        minutes = max(1, round(seconds / 60))
        hours, remainder = divmod(minutes, 60)
        return f"{hours} hr {remainder} mins" if hours else f"{minutes} mins"

    def _photo_url(self, visit, kind):
        field = getattr(visit, f"{kind}_selfie")
        if not field:
            return ""
        return reverse("nurse_portal:visit-photo", kwargs={"visit_id": visit.pk, "kind": kind})

    def get_start_selfie(self, visit):
        return self._photo_url(visit, "start")

    def get_end_selfie(self, visit):
        return self._photo_url(visit, "end")

    def get_end_photo(self, visit):
        return self.get_end_selfie(visit)


class BookingStatusSerializer(serializers.Serializer):
    """Admin update: a new status, a note for the patient, or both."""

    status = serializers.ChoiceField(choices=Booking.Status.choices, required=False)
    admin_notes = serializers.CharField(max_length=2000, required=False, allow_blank=True, trim_whitespace=True)

    def validate(self, data):
        if "status" not in data and "admin_notes" not in data:
            raise serializers.ValidationError("Send a new status, admin notes, or both.")
        return data


class AssignNurseSerializer(serializers.Serializer):
    nurse_id = serializers.CharField(max_length=64)


class VisitStartSerializer(serializers.Serializer):
    start_selfie = serializers.ImageField(
        required=True, error_messages={"required": "Start selfie photo is required."}
    )

    def validate_start_selfie(self, value):
        try:
            validate_image_upload(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from None
        return value


class VisitEndSerializer(serializers.Serializer):
    end_selfie = serializers.ImageField(required=True, error_messages={"required": "End selfie photo is required."})
    notes = serializers.CharField(max_length=2000, trim_whitespace=True)

    def validate_notes(self, value):
        if not value:
            raise serializers.ValidationError("Visit notes are required.")
        return value

    def validate_end_selfie(self, value):
        if value is None:
            return None
        try:
            validate_image_upload(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.messages) from None
        return value

