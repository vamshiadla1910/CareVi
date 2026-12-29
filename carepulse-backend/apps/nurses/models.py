"""Nurse details, linked one-to-one to a User with role=nurse."""
from django.conf import settings
from django.db import models

from apps.common.models import BaseModel


class NurseProfile(BaseModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="nurse_profile"
    )
    # Public staff number, e.g. CPN-2026-00001. Empty for accounts made before it existed.
    nurse_id = models.CharField(max_length=20, unique=True, null=True, blank=True)
    # The job application this account was created from (empty when an admin added the nurse directly).
    application = models.OneToOneField(
        "applications.NurseApplication", null=True, blank=True, on_delete=models.SET_NULL,
        related_name="nurse_profile",
    )
    qualification = models.CharField(max_length=120, blank=True)
    experience = models.CharField(max_length=120, blank=True)
    specialization = models.CharField(max_length=120)
    city = models.CharField(max_length=80)
    preferred_shift = models.CharField(max_length=40, blank=True)
    registration_number = models.CharField(max_length=60, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )
    created_by_admin = models.ForeignKey(
        "users.AdminProfile", null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    class Meta:
        db_table = "nurse_profiles"

    def __str__(self):
        return f"Nurse: {self.user.full_name}"
