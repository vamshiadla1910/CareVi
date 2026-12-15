"""Read queries for nurses."""
from apps.common.constants import Role
from apps.users.models import User


def nurse_accounts():
    """Every nurse account, newest first, with its profile (accounts made before profiles existed have none)."""
    return User.objects.filter(role=Role.NURSE).select_related("nurse_profile").order_by("-date_joined")
