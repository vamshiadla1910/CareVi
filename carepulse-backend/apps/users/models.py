"""One account table for everyone (patients, nurses, admins), with a role."""
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone

from apps.common.constants import AdminRole, Role
from apps.common.models import UUIDModel
from apps.common.validators import validate_avatar_data_url

from .managers import UserManager


class User(UUIDModel, AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True)
    # Stored as E.164, e.g. +919876543210
    phone = models.CharField(max_length=13, unique=True)
    full_name = models.CharField(max_length=120)
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.PATIENT, db_index=True)
    # Small data-URL image for now; moves to the documents app (private storage) later.
    avatar = models.TextField(blank=True, validators=[validate_avatar_data_url])
    phone_verified_at = models.DateTimeField(null=True, blank=True)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    EMAIL_FIELD = "email"
    REQUIRED_FIELDS = ["phone", "full_name"]

    class Meta:
        ordering = ["-date_joined"]

    def __str__(self):
        return f"{self.full_name} <{self.email}>"

    @property
    def is_phone_verified(self):
        return self.phone_verified_at is not None


class AdminProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="admin_profile")
    admin_role = models.CharField(max_length=12, choices=AdminRole.choices, default=AdminRole.OPERATIONS)
    department = models.CharField(max_length=120, blank=True)

    def __str__(self):
        return f"{self.user.full_name} ({self.get_admin_role_display()})"
