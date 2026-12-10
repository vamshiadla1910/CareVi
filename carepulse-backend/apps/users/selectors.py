"""Read queries for user accounts."""
from apps.common.validators import normalize_indian_mobile

from .models import User


def user_by_identifier(identifier):
    """Find an active user by email or mobile number. Returns None if not found."""
    identifier = (identifier or "").strip()
    if not identifier:
        return None
    if "@" in identifier:
        return User.objects.filter(email__iexact=identifier, is_active=True).first()
    try:
        phone = normalize_indian_mobile(identifier)
    except Exception:
        return None
    return User.objects.filter(phone=phone, is_active=True).first()


def phone_is_registered(phone_e164):
    return User.objects.filter(phone=phone_e164).exists()


def email_is_registered(email):
    return User.objects.filter(email__iexact=email).exists()
