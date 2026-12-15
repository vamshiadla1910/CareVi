"""Nurse details, linked one-to-one to a User with role=nurse."""
from django.conf import settings
from django.db import models

from apps.common.models import BaseModel


class NurseProfile(BaseModel):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="nurse_profile"
    )
    experience = models.CharField(max_length=20, blank=True)
    specialization = models.CharField(max_length=120)
    city = models.CharField(max_length=80)
    preferred_shift = models.CharField(max_length=40, blank=True)
    registration_number = models.CharField(max_length=60, blank=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, null=True, blank=True, on_delete=models.SET_NULL, related_name="+"
    )

    def __str__(self):
        return f"Nurse: {self.user.full_name}"
