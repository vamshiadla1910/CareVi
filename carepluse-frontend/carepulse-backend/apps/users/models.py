"""User and AdminProfile (verifier / operations / super)."""

from django.contrib.auth.models import AbstractUser
from django.db import models

from apps.common.constants import AdminLevel, Role
from apps.common.models import TimeStampedModel

from .managers import UserManager


class User(AbstractUser):
    username = None
    phone = models.CharField(max_length=15, unique=True)
    email = models.EmailField(blank=True)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.PATIENT)

    USERNAME_FIELD = "phone"
    REQUIRED_FIELDS = []

    objects = UserManager()

    def __str__(self):
        return self.phone


class AdminProfile(TimeStampedModel):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="admin_profile")
    level = models.CharField(max_length=20, choices=AdminLevel.choices)

    def __str__(self):
        return f"{self.user} ({self.level})"
