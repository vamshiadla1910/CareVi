"""Read queries for nurses."""
from django.db.models import Q

from apps.common.constants import Role
from apps.users.models import User

APPROVED_APP_STATUSES = ("approved", "email_sent")


def nurse_accounts():
    """Every nurse account, newest first, with its application/profile record."""
    return (
        User.objects.filter(role=Role.NURSE)
        .filter(
            Q(nurse_application__isnull=True)
            | Q(nurse_application__is_manual=True)
            | Q(nurse_application__status__in=APPROVED_APP_STATUSES)
        )
        .select_related("nurse_application", "nurse_credentials")
        .order_by("-date_joined")
    )


def available_nurses():
    """Active manual nurses and verified job applicants ready for patient assignment."""
    return (
        User.objects.filter(role=Role.NURSE, is_active=True)
        .filter(
            Q(nurse_application__isnull=True)
            | Q(nurse_application__is_manual=True)
            | Q(nurse_application__status__in=APPROVED_APP_STATUSES)
        )
        .select_related("nurse_application", "nurse_credentials")
        .order_by("nurse_credentials__full_name")
    )
