"""Roles and shared choices."""
from django.db import models


class Role(models.TextChoices):
    PATIENT = "patient", "Patient"
    NURSE = "nurse", "Nurse"
    ADMIN = "admin", "Admin"


class AdminRole(models.TextChoices):
    VERIFIER = "verifier", "Verifier"
    OPERATIONS = "operations", "Operations"
    SUPER = "super", "Super admin"


class OTPPurpose(models.TextChoices):
    REGISTER = "register", "Registration"
    LOGIN = "login", "Login"
