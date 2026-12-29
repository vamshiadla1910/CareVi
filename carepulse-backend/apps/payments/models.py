"""Persistent payment requests and Cashfree order attempts."""
from django.conf import settings
from django.db import models

from apps.common.models import BaseModel


class PaymentRequest(BaseModel):
    class Status(models.TextChoices):
        REQUESTED = "REQUESTED", "Requested"
        PENDING = "PENDING", "Pending"
        PAID = "PAID", "Paid"
        FAILED = "FAILED", "Failed"
        EXPIRED = "EXPIRED", "Expired"
        REFUND_PENDING = "REFUND_PENDING", "Refund pending"
        REFUNDED = "REFUNDED", "Refunded"

    booking = models.OneToOneField(
        "bookings.Booking",
        on_delete=models.PROTECT,
        related_name="payment_request",
    )
    requested_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="created_payment_requests",
    )
    requested_by_admin = models.ForeignKey(
        "users.AdminProfile",
        null=True,
        blank=True,
        on_delete=models.PROTECT,
        related_name="created_payment_requests",
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="INR")
    description = models.CharField(max_length=255, blank=True)
    notes = models.TextField(blank=True)
    due_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.REQUESTED, db_index=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    payment_method = models.CharField(max_length=64, blank=True)

    class Meta:
        db_table = "payment_requests"
        ordering = ("-created_at",)
        constraints = [
            models.CheckConstraint(condition=models.Q(amount__gt=0), name="payment_request_amount_positive"),
            models.CheckConstraint(condition=models.Q(currency="INR"), name="payment_request_currency_inr"),
        ]

    def __str__(self):
        return f"{self.booking.booking_reference} - {self.amount} {self.currency} - {self.status}"


class PaymentAttempt(BaseModel):
    class Status(models.TextChoices):
        CREATING = "CREATING", "Creating order"
        ACTIVE = "ACTIVE", "Active"
        PAID = "PAID", "Paid"
        FAILED = "FAILED", "Failed"
        EXPIRED = "EXPIRED", "Expired"
        TERMINATED = "TERMINATED", "Terminated"

    payment_request = models.ForeignKey(PaymentRequest, on_delete=models.PROTECT, related_name="attempts")
    order_id = models.CharField(max_length=64, unique=True)
    payment_session_id = models.CharField(max_length=1024, blank=True)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.CREATING, db_index=True)
    cf_payment_id = models.CharField(max_length=64, null=True, blank=True, unique=True)
    payment_method = models.CharField(max_length=64, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "payment_attempts"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=("payment_request", "status"))]

    def __str__(self):
        return f"{self.order_id} - {self.status}"


class CashfreeWebhookEvent(BaseModel):
    """Keep only an event digest and processing metadata, never the raw webhook body."""

    event_hash = models.CharField(max_length=64, unique=True)
    event_type = models.CharField(max_length=100, blank=True)
    order_id = models.CharField(max_length=64, blank=True)
    processing_result = models.CharField(max_length=32, blank=True)

    class Meta:
        db_table = "cashfree_webhook_events"

    def __str__(self):
        return f"{self.event_type} - {self.order_id}"
