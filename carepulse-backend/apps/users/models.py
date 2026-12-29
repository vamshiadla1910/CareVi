"""One account table for everyone (patients, nurses, admins), with a role."""
import uuid

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.contrib.auth.models import Group, Permission
from django.db import models
from django.utils import timezone

from apps.common.constants import AdminRole, Role
from apps.common.models import UUIDModel
from apps.common.validators import validate_avatar_data_url

from .managers import AdminProfileManager, UserManager

PATIENT_NURSE_ROLES = ((Role.PATIENT, Role.PATIENT.label), (Role.NURSE, Role.NURSE.label))


class User(UUIDModel, AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True)
    # Stored as E.164, e.g. +919876543210
    phone = models.CharField(max_length=13, unique=True)
    full_name = models.CharField(max_length=120)
    role = models.CharField(max_length=10, choices=PATIENT_NURSE_ROLES, default=Role.PATIENT, db_index=True)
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
        return f"{self.full_name} <{self.email}>"


class AdminProfile(AbstractBaseUser, PermissionsMixin):
    account_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    full_name = models.CharField(max_length=120)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=13, unique=True)
    avatar = models.TextField(blank=True, validators=[validate_avatar_data_url])
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=True)
    date_joined = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)
    login_attempts = models.JSONField(default=list, blank=True)
    sessions = models.JSONField(default=list, blank=True)
    groups = models.ManyToManyField(
        Group,
        blank=True,
        related_name="admin_profiles",
        related_query_name="admin_profile",
    )
    user_permissions = models.ManyToManyField(
        Permission,
        blank=True,
        related_name="admin_profiles",
        related_query_name="admin_profile",
    )
    admin_role = models.CharField(max_length=12, choices=AdminRole.choices, default=AdminRole.OPERATIONS)
    department = models.CharField(max_length=120, blank=True)
    # Job title shown on the admin profile (e.g. "Clinical Administrator"). Display text only:
    # it never changes the account's real role or permissions.
    designation = models.CharField(max_length=120, blank=True)

    class Meta:
        db_table = "admin_profiles"

    objects = AdminProfileManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["phone", "full_name"]

    def __str__(self):
        return f"{self.full_name} ({self.get_admin_role_display()})"

    @property
    def role(self):
        return Role.ADMIN



class _AccountHistory(models.Model):
    action = models.CharField(max_length=80, db_index=True)
    field_name = models.CharField(max_length=80, blank=True)
    old_value = models.TextField(blank=True)
    new_value = models.TextField(blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        abstract = True
        ordering = ["-created_at"]


class AdminHistory(_AccountHistory):
    account = models.ForeignKey(AdminProfile, on_delete=models.PROTECT, related_name="history", null=True, blank=True)

    class Meta(_AccountHistory.Meta):
        abstract = False
        db_table = "admin_history"
        indexes = [models.Index(fields=("account", "created_at"), name="admin_hist_acct_date_idx")]


class PatientHistory(_AccountHistory):
    account = models.ForeignKey(User, on_delete=models.PROTECT, related_name="history")

    class Meta(_AccountHistory.Meta):
        abstract = False
        db_table = "patient_history"
        indexes = [models.Index(fields=("account", "created_at"), name="patient_hist_acct_date_idx")]
