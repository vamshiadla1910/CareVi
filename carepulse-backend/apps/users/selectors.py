"""Read queries for user accounts."""
from apps.common.validators import normalize_indian_mobile
from apps.nurses.models import NurseCredential

from .models import User


def user_by_identifier(identifier):
    """Find an active user by email or mobile number. Returns None if not found."""
    identifier = (identifier or "").strip()
    if not identifier:
        return None
    if "@" in identifier:
        nurse = NurseCredential.objects.select_related("user").filter(
            email__iexact=identifier,
            user__is_active=True,
        ).first()
        return nurse.user if nurse else User.objects.filter(email__iexact=identifier, is_active=True).first()
    try:
        phone = normalize_indian_mobile(identifier)
    except Exception:
        return None
    nurse = NurseCredential.objects.select_related("user").filter(phone=phone, user__is_active=True).first()
    if nurse:
        return nurse.user
    return User.objects.filter(phone=phone, is_active=True).first()


def phone_is_registered(phone_e164, *, exclude_user=None):
    users = User.objects.filter(phone=phone_e164)
    nurses = NurseCredential.objects.filter(phone=phone_e164)
    if exclude_user is not None:
        users = users.exclude(pk=exclude_user.pk)
        nurses = nurses.exclude(user=exclude_user)
    return users.exists() or nurses.exists()


def email_is_registered(email, *, exclude_user=None):
    users = User.objects.filter(email__iexact=email)
    nurses = NurseCredential.objects.filter(email__iexact=email)
    if exclude_user is not None:
        users = users.exclude(pk=exclude_user.pk)
        nurses = nurses.exclude(user=exclude_user)
    return users.exists() or nurses.exists()
