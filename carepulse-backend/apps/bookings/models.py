"""An appointment request made by a patient for one service from the catalogue."""
import os
import secrets
import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.common.models import BaseModel
from apps.common.storage import private_storage


def new_booking_reference():
    """Readable, hard-to-guess reference such as CP-20261215-7K3Q9D."""
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"  # no 0/O or 1/I, so it is easy to read out on the phone
    code = "".join(secrets.choice(alphabet) for _ in range(6))
    return f"CP-{timezone.localdate():%Y%m%d}-{code}"


class Booking(BaseModel):
    """id (UUID), created_at and updated_at come from BaseModel."""

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"
        CANCELLED = "CANCELLED", "Cancelled"
        COMPLETED = "COMPLETED", "Completed"

    # One open (pending or approved) request per patient, service and date.
    OPEN_STATUSES = (Status.PENDING, Status.APPROVED)

    booking_reference = models.CharField(max_length=20, unique=True, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="bookings")
    service = models.ForeignKey("catalog.Service", on_delete=models.PROTECT, related_name="bookings")

    # The person who needs care (may be a relative of the account holder), as typed in the form.
    patient_name = models.CharField(max_length=120)
    phone_number = models.CharField(max_length=13)  # E.164, e.g. +919876543210
    purpose = models.CharField(max_length=200, blank=True)
    # Preferred start date is optional in the form.
    appointment_date = models.DateField(null=True, blank=True, db_index=True)
    # Free text from the form, e.g. "12-Hour Day Shift (8:00 AM - 8:00 PM)".
    preferred_time = models.CharField(max_length=100)
    address = models.CharField(max_length=500)
    city = models.CharField(max_length=100, blank=True)
    # Optional map pin from the booking form, so the nurse can navigate to the exact spot.
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    care_requirements = models.TextField()
    additional_notes = models.TextField(blank=True)

    status = models.CharField(max_length=10, choices=Status.choices, default=Status.PENDING, db_index=True)
    admin_notes = models.TextField(blank=True)
    nurse = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="assigned_bookings",
    )
    assigned_at = models.DateTimeField(null=True, blank=True)
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="+",
    )

    class Meta:
        db_table = "bookings"
        ordering = ("-created_at",)
        constraints = [
            # Database-level guard against double submissions (for example a double click).
            models.UniqueConstraint(
                fields=("user", "patient_name", "service", "appointment_date"),
                condition=models.Q(status__in=["PENDING", "APPROVED"]),
                name="one_open_booking_per_service_per_day",
            ),
        ]

    def __str__(self):
        return f"{self.booking_reference} - {self.service} - {self.status}"

    def save(self, *args, **kwargs):
        # A new booking gets its reference here. About a billion codes per day, so a clash is
        # very unlikely; we still check, and the unique column is the final guard.
        if not self.booking_reference:
            reference = new_booking_reference()
            while Booking.objects.filter(booking_reference=reference).exists():
                reference = new_booking_reference()
            self.booking_reference = reference
        super().save(*args, **kwargs)


class NurseAssignment(BaseModel):
    """Current and historical nurse assignments for an approved, paid booking."""

    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        ACCEPTED = "accepted", "Accepted"
        REJECTED = "rejected", "Rejected"

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="nurse_assignments")
    nurse = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="nurse_assignments"
    )
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    assigned_at = models.DateTimeField(default=timezone.now)
    ended_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.ACCEPTED, db_index=True)

    class Meta:
        db_table = "nurse_assignments"
        ordering = ("-assigned_at", "-created_at")
        constraints = [
            models.UniqueConstraint(
                fields=("booking",),
                condition=models.Q(is_active=True),
                name="one_active_nurse_assignment_per_booking",
            ),
        ]

    def __str__(self):
        state = "active" if self.is_active else "ended"
        return f"{self.booking.booking_reference} - {self.nurse.nurse_credentials.full_name} ({state})"


def visit_selfie_upload_path(instance, filename):
    ext = os.path.splitext(filename)[1].lower() or ".jpg"
    return f"visits/selfies/{timezone.now():%Y/%m}/{uuid.uuid4().hex}{ext}"


class Visit(BaseModel):
    """A nursing visit recorded by the nurse assigned to a booking."""

    class Status(models.TextChoices):
        NOT_STARTED = "not_started", "Not Started"
        IN_PROGRESS = "in_progress", "In Progress"
        COMPLETED = "completed", "Completed"

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name="visits")
    nurse = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="nurse_visits")
    patient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="patient_visits")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.NOT_STARTED, db_index=True)
    started_at = models.DateTimeField(null=True, blank=True)
    ended_at = models.DateTimeField(null=True, blank=True)
    start_selfie = models.ImageField(
        upload_to=visit_selfie_upload_path, storage=private_storage, null=True, blank=True, max_length=255
    )
    end_selfie = models.ImageField(
        upload_to=visit_selfie_upload_path, storage=private_storage, null=True, blank=True, max_length=255
    )
    notes = models.TextField(blank=True)

    class Meta:
        db_table = "visits"
        ordering = ("-started_at", "-created_at")
        constraints = [
            models.UniqueConstraint(
                fields=("booking",),
                condition=models.Q(status="in_progress"),
                name="one_in_progress_visit_per_booking",
            ),
        ]

    def __str__(self):
        return f"Visit {self.booking.booking_reference} ({self.status})"
