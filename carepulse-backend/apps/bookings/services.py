"""Booking actions. Views call these; the rules live here, in one place."""
from django.db import IntegrityError, transaction

from apps.audit.services import log_action
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure

from .models import Booking
from .serializers import DUPLICATE_MESSAGE
from .transitions import PATIENT_CANCELLABLE, admin_can_move


def create_booking(*, user, data, request=None):
    """Save a new PENDING booking owned by the signed-in user."""
    try:
        with transaction.atomic():
            booking = Booking.objects.create(
                user=user,  # always the signed-in account, never a value from the request body
                patient_name=data["patient_name"],
                service=data["service"],
                purpose=data["purpose"],
                phone_number=data.get("phone_number") or user.phone,
                appointment_date=data.get("appointment_date"),
                preferred_time=data["preferred_time"],
                address=data["address"],
                city=data.get("city", ""),
                latitude=data.get("latitude"),
                longitude=data.get("longitude"),
                care_requirements=data["care_requirements"],
                additional_notes=data.get("additional_notes", ""),
            )
    except IntegrityError:
        # Two identical submissions at the same moment (e.g. a double click): the database stops the second.
        raise ServiceError(DUPLICATE_MESSAGE) from None
    log_action(actor=user, action="booking.created", target=booking, request=request,
               metadata={"reference": booking.booking_reference})
    return booking


def update_booking_status(*, booking, admin, new_status=None, admin_notes=None, request=None):
    """Admin: change the status and/or the note. Only the moves in transitions.py are allowed."""
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(pk=booking.pk)  # latest copy, locked
        old_status = booking.status
        # Keep only what was sent and is really different from what is saved.
        sent = {"status": new_status, "admin_notes": admin_notes}
        changed = {field: value for field, value in sent.items()
                   if value is not None and value != getattr(booking, field)}
        ensure("status" not in changed or admin_can_move(old_status, new_status),
               f"A {old_status.lower()} booking cannot be changed to {str(new_status).lower()}.")

        for field, value in changed.items():
            setattr(booking, field, value)
        booking.save(update_fields=[*changed, "updated_at"] if changed else [])

    if changed:
        log_action(actor=admin, action="booking.status_updated", target=booking, request=request,
                   metadata={"reference": booking.booking_reference, "from": old_status, "to": booking.status,
                             "fields": list(changed)})
    return booking


def cancel_by_patient(*, booking, user, request=None):
    """Patient: cancel their own booking while it is still pending."""
    with transaction.atomic():
        booking = Booking.objects.select_for_update().get(pk=booking.pk)
        ensure(booking.status in PATIENT_CANCELLABLE,
               f"This booking is {booking.get_status_display().lower()} and can no longer be cancelled here. "
               "Please contact CarePulse.")
        booking.status = Booking.Status.CANCELLED
        booking.save(update_fields=["status", "updated_at"])
    log_action(actor=user, action="booking.cancelled_by_patient", target=booking, request=request,
               metadata={"reference": booking.booking_reference})
    return booking
