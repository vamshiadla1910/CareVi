"""Shared identity rows; nurse account and profile details live in nurse_credentials."""
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.utils import timezone

from apps.common.constants import AdminRole, Role
from apps.common.models import UUIDModel
from apps.common.validators import validate_avatar_data_url

from .managers import UserManager


class User(UUIDModel, AbstractBaseUser, PermissionsMixin):
    # Nurse identity rows leave personal fields blank; NurseCredential is their source of truth.
    email = models.EmailField(unique=True, null=True, blank=True)
    # Stored as E.164, e.g. +919876543210
    phone = models.CharField(max_length=13, unique=True, null=True, blank=True)
    full_name = models.CharField(max_length=120, blank=True, default="")
    role = models.CharField(max_length=10, choices=Role.choices, default=Role.PATIENT, db_index=True)
    # Small data-URL image for now; moves to the documents app (private storage) later.
    avatar = models.TextField(blank=True, validators=[validate_avatar_data_url])

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    EMAIL_FIELD = "email"
    REQUIRED_FIELDS = ["phone", "full_name"]

    class Meta:
        db_table = "users"
        ordering = ["-date_joined"]

    def __str__(self):
        if self.role == Role.NURSE:
            return f"Nurse identity {self.pk}"
        return f"{self.full_name} <{self.email}>"


class AdminProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="admin_profile")
    admin_role = models.CharField(max_length=12, choices=AdminRole.choices, default=AdminRole.OPERATIONS)
    department = models.CharField(max_length=120, blank=True)
    # Job title shown on the admin profile (e.g. "Clinical Administrator"). Display text only:
    # it never changes the account's real role or permissions.
    designation = models.CharField(max_length=120, blank=True)

    class Meta:
        db_table = "admin_profiles"

    def __str__(self):
        return f"{self.user.full_name} ({self.get_admin_role_display()})"
