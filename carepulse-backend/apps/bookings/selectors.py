"""Read-only booking queries."""
from apps.common.constants import Role

from .models import Booking


def all_bookings():
    # Fetch related patient, service, and payment request data in the same query.
    return Booking.objects.select_related("user", "service", "payment_request")


def bookings_of(user):
    """Only this user's own bookings."""
    return all_bookings().filter(user=user)


def visible_bookings(user):
    """Admins see every booking; everyone else sees only their own."""
    return all_bookings() if user.role == Role.ADMIN else bookings_of(user)
