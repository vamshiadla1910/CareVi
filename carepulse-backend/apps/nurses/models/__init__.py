"""Nurse account and profile fields; application history remains in apps.applications."""
from django.conf import settings
from django.contrib.auth.hashers import check_password, is_password_usable, make_password
from django.db import models

from apps.common.constants import Role


class NurseCredential(models.Model):
    """Canonical nurse login and profile record, linked to a minimal shared identity."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name="nurse_credentials",
    )
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=13, unique=True)
    full_name = models.CharField(max_length=120, blank=True, default="")
    avatar = models.TextField(blank=True)
    password = models.CharField(max_length=128)
    nurse_id = models.CharField(max_length=20, null=True, blank=True, unique=True)
    qualification = models.CharField(max_length=120, blank=True, default="")
    experience = models.CharField(max_length=120, blank=True, default="")
    specialization = models.CharField(max_length=120, blank=True, default="")
    city = models.CharField(max_length=80, blank=True, default="")
    preferred_shift = models.CharField(max_length=40, blank=True, default="")
    registration_number = models.CharField(max_length=60, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "nurse_credentials"

    def set_password(self, raw_password):
        self.password = make_password(raw_password)

    def check_password(self, raw_password):
        return check_password(raw_password, self.password)

    def has_usable_password(self):
        return is_password_usable(self.password)


def has_account_password(user):
    if user.role != Role.NURSE:
        return user.has_usable_password()
    try:
        return user.nurse_credentials.has_usable_password()
    except NurseCredential.DoesNotExist:
        return False


def check_account_password(user, raw_password):
    if user.role != Role.NURSE:
        return user.check_password(raw_password)
    try:
        return user.nurse_credentials.check_password(raw_password)
    except NurseCredential.DoesNotExist:
        return False


def set_account_password(user, raw_password):
    if user.role != Role.NURSE:
        user.set_password(raw_password)
        user.save(update_fields=["password"])
        return
    credential = user.nurse_credentials
    credential.set_password(raw_password)
    credential.save(update_fields=["password", "updated_at"])


def account_record(user):
    if user.role != Role.NURSE:
        return user
    return user.nurse_credentials


def account_email(user):
    return account_record(user).email


def account_phone(user):
    return account_record(user).phone


def account_name(user):
    return account_record(user).full_name


def account_avatar(user):
    return account_record(user).avatar


def account_field(user, field):
    return getattr(account_record(user), field)
