"""OTP codes and login attempts."""
from django.conf import settings
from django.db import models
from django.utils import timezone

from apps.common.constants import OTPPurpose
from apps.common.models import UUIDModel


class OTPCode(UUIDModel):
    """A one-time code sent to a mobile number. Only a keyed hash of the code is stored."""

    phone = models.CharField(max_length=13, db_index=True)  # E.164
    purpose = models.CharField(max_length=10, choices=OTPPurpose.choices)
    # Null for registration (the account does not exist yet); set for login.
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.CASCADE, related_name="otp_codes"
    )
    code_hash = models.CharField(max_length=64)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    consumed_at = models.DateTimeField(null=True, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [models.Index(fields=["phone", "purpose", "created_at"])]

    def __str__(self):
        return f"OTP {self.purpose} for {self.phone} at {self.created_at:%Y-%m-%d %H:%M}"

    @property
    def is_expired(self):
        return self.expires_at <= timezone.now()


class LoginAttempt(models.Model):
    class Method(models.TextChoices):
        PASSWORD = "password", "Password"
        OTP = "otp", "Mobile OTP"

    # Normalised email (lower-case) or E.164 phone that was typed in
    identifier = models.CharField(max_length=254, db_index=True)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.CASCADE, related_name="login_attempts"
    )
    method = models.CharField(max_length=10, choices=Method.choices)
    success = models.BooleanField()
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{'OK' if self.success else 'FAIL'} {self.identifier} ({self.method})"
