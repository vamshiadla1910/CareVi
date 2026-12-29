"""Read-only booking queries."""
import uuid

from apps.common.constants import Role

from .models import Booking, NurseAssignment, Visit


def all_bookings():
    # Fetch related patient, service, and payment request data in the same query.
    return Booking.objects.select_related(
        "user", "service", "payment_request", "nurse", "nurse__nurse_application",
        "nurse__nurse_credentials", "assigned_by"
    ).prefetch_related("visits", "nurse_assignments")


def bookings_of(user):
    """Only this user's own bookings."""
    return all_bookings().filter(user=user)


def visible_bookings(user):
    """Admins see every booking; everyone else sees only their own."""
    return all_bookings() if user.role == Role.ADMIN else bookings_of(user)


def bookings_for_nurse(nurse):
    """Active assignments for this nurse only."""
    return (
        all_bookings()
        .filter(
            nurse_assignments__nurse=nurse,
            nurse_assignments__is_active=True,
            nurse_assignments__status=NurseAssignment.Status.ACCEPTED,
        )
        .distinct()
        .prefetch_related("visits")
    )


def assignment_requests_for_nurse(nurse):
    return (
        NurseAssignment.objects.filter(
            nurse=nurse,
            is_active=True,
            status=NurseAssignment.Status.PENDING,
        )
        .select_related("booking", "booking__user", "booking__service", "booking__payment_request", "nurse")
        .prefetch_related("booking__visits", "booking__nurse_assignments")
        .order_by("-assigned_at")
    )


def visits_for_booking(booking):
    return Visit.objects.filter(booking=booking).select_related("booking", "nurse", "patient")


def visits_for_nurse(nurse):
    return Visit.objects.filter(nurse=nurse).select_related("booking", "booking__service", "patient")


def booking_for_nurse(identifier, nurse):
    text = str(identifier or "").strip()
    try:
        return bookings_for_nurse(nurse).filter(pk=uuid.UUID(text)).first()
    except ValueError:
        return bookings_for_nurse(nurse).filter(booking_reference=text).first()


def find_booking(identifier):
    """Find a booking by UUID or its public reference."""
    text = str(identifier or "").strip()
    try:
        return all_bookings().filter(pk=uuid.UUID(text)).first()
    except ValueError:
        return all_bookings().filter(booking_reference=text).first()
