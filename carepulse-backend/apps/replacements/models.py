"""Nurse replacement requests raised by patients and resolved by admins."""
import secrets

from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.common.models import BaseModel


def new_replacement_reference():
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"
    code = "".join(secrets.choice(alphabet) for _ in range(6))
    return f"REP-{timezone.localdate():%Y%m%d}-{code}"


class NurseReplacementRequest(BaseModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending Review"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"
        COMPLETED = "completed", "Completed"

    reference = models.CharField(max_length=24, unique=True, editable=False)
    assignment = models.ForeignKey(
        "bookings.NurseAssignment", on_delete=models.CASCADE, related_name="replacement_requests"
    )
    booking = models.ForeignKey("bookings.Booking", on_delete=models.CASCADE, related_name="replacement_requests")
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="patient_replacement_requests"
    )
    current_nurse = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="replacements_from"
    )
    requested_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="requested_replacements"
    )
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING, db_index=True)
    new_nurse = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="replacements_to"
    )
    admin_note = models.TextField(blank=True)

    class Meta:
        db_table = "nurse_replacement_requests"
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(
                fields=("assignment",),
                condition=models.Q(status="pending"),
                name="one_pending_replacement_per_assignment",
            ),
        ]

    def __str__(self):
        return f"{self.reference} ({self.booking.booking_reference}) - {self.status}"

    def save(self, *args, **kwargs):
        if not self.reference:
            reference = new_replacement_reference()
            while NurseReplacementRequest.objects.filter(reference=reference).exists():
                reference = new_replacement_reference()
            self.reference = reference
        super().save(*args, **kwargs)
