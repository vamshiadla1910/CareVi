"""Login attempt records."""
from django.conf import settings
from django.db import models


class LoginAttempt(models.Model):
    class Method(models.TextChoices):
        PASSWORD = "password", "Password"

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
        db_table = "login_attempts"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{'OK' if self.success else 'FAIL'} {self.identifier} ({self.method})"
