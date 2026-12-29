"""Booking actions. Views call these; the rules live here, in one place."""
import uuid

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.audit.services import log_action
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure
from apps.nurses.selectors import available_nurses
from apps.payments.models import PaymentRequest

from .models import Booking, NurseAssignment, Visit
from .serializers import DUPLICATE_MESSAGE
from .transitions import PATIENT_CANCELLABLE, admin_can_move, check_assignment_transition, check_visit_transition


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


def _resolve_available_nurse(identifier):
    text = str(identifier or "").strip()
    ensure(text, "nurse_id is required.")
    try:
        nurse_id = uuid.UUID(text)
    except ValueError:
        nurse = available_nurses().filter(nurse_credentials__nurse_id__iexact=text).first()
    else:
        nurse = available_nurses().filter(pk=nurse_id).first()
    ensure(nurse is not None, "Nurse account not found or unavailable.")
    return nurse


def assign_nurse_to_booking(*, booking, nurse_identifier, admin, request=None, allow_reassignment=True):
    """Assign or change a nurse, retaining history and enforcing booking/payment eligibility."""
    was_reassigned = False
    try:
        with transaction.atomic():
            booking = (
                Booking.objects.select_for_update()
                .select_related("payment_request", "nurse", "assigned_by")
                .get(pk=booking.pk)
            )
            try:
                payment_succeeded = booking.payment_request.status == PaymentRequest.Status.PAID
            except PaymentRequest.DoesNotExist:
                payment_succeeded = False
            check_assignment_transition(booking.status, payment_succeeded)

            nurse = _resolve_available_nurse(nurse_identifier)
            current = (
                NurseAssignment.objects.select_for_update()
                .filter(booking=booking, is_active=True)
                .first()
            )
            if current is None and booking.nurse_id:
                current = NurseAssignment.objects.create(
                    booking=booking,
                    nurse_id=booking.nurse_id,
                    assigned_by_id=booking.assigned_by_id,
                    assigned_at=booking.assigned_at or timezone.now(),
                )
            was_reassigned = current is not None
            ensure(
                allow_reassignment or not was_reassigned,
                "This booking already has an assigned nurse. Use the change nurse action.",
            )
            ensure(
                current is None or current.nurse_id != nurse.pk,
                "This nurse is already assigned to the booking.",
            )
            previous_nurse_id = current.nurse_id if current else None
            assigned_at = timezone.now()
            if current:
                current.is_active = False
                current.ended_at = assigned_at
                current.save(update_fields=["is_active", "ended_at", "updated_at"])
            assignment = NurseAssignment.objects.create(
                booking=booking,
                nurse=nurse,
                assigned_by=admin,
                assigned_at=assigned_at,
                status=NurseAssignment.Status.PENDING,
            )
            booking.nurse = nurse
            booking.assigned_at = assigned_at
            booking.assigned_by = admin
            booking.save(update_fields=["nurse", "assigned_at", "assigned_by", "updated_at"])
    except IntegrityError:
        raise ServiceError("A nurse assignment already exists for this booking. Please try again.") from None

    action = "reassigned" if was_reassigned else "assigned"
    log_action(
        actor=admin,
        action=f"booking.nurse_{action}",
        target=booking,
        request=request,
        metadata={
            "reference": booking.booking_reference,
            "nurse_id": str(nurse.pk),
            "assignment_id": str(assignment.pk),
            "previous_nurse_id": str(previous_nurse_id or ""),
        },
    )
    return booking, was_reassigned


def respond_to_nurse_assignment(*, assignment_id, nurse, decision, request=None):
    """A nurse accepts or rejects an active assignment offer."""
    with transaction.atomic():
        assignment_ref = NurseAssignment.objects.filter(
            pk=assignment_id,
            nurse=nurse,
            is_active=True,
            status=NurseAssignment.Status.PENDING,
        ).only("booking_id").first()
        ensure(assignment_ref is not None, "This assignment is no longer waiting for your response.")

        booking = Booking.objects.select_for_update().select_related("payment_request", "user").get(
            pk=assignment_ref.booking_id
        )
        assignment = NurseAssignment.objects.select_for_update().get(pk=assignment_ref.pk)
        ensure(
            assignment.is_active and assignment.status == NurseAssignment.Status.PENDING,
            "This assignment is no longer waiting for your response.",
        )

        if decision == NurseAssignment.Status.ACCEPTED:
            try:
                payment_succeeded = booking.payment_request.status == PaymentRequest.Status.PAID
            except PaymentRequest.DoesNotExist:
                payment_succeeded = False
            check_assignment_transition(booking.status, payment_succeeded)
            assignment.status = NurseAssignment.Status.ACCEPTED
            assignment.save(update_fields=["status", "updated_at"])
        else:
            assignment.status = NurseAssignment.Status.REJECTED
            assignment.is_active = False
            assignment.ended_at = timezone.now()
            assignment.save(update_fields=["status", "is_active", "ended_at", "updated_at"])
            if booking.nurse_id == nurse.pk:
                booking.nurse = None
                booking.assigned_at = None
                booking.assigned_by = None
                booking.save(update_fields=["nurse", "assigned_at", "assigned_by", "updated_at"])

    log_action(
        actor=nurse,
        action=f"booking.nurse_{decision}",
        target=booking,
        request=request,
        metadata={"reference": booking.booking_reference, "assignment_id": str(assignment.pk)},
    )
    return assignment


def start_visit(*, booking, nurse, start_selfie, request=None):
    """Create a visit only while this nurse holds the booking's active assignment."""
    try:
        with transaction.atomic():
            locked_booking = Booking.objects.select_for_update().get(pk=booking.pk)
            ensure(
                NurseAssignment.objects.filter(
                    booking=locked_booking, nurse=nurse, is_active=True
                ).exists(),
                "You are no longer assigned to this booking.",
            )
            check_visit_transition(None, Visit.Status.IN_PROGRESS)
            visit = Visit.objects.create(
                booking=locked_booking,
                patient=locked_booking.user,
                nurse=nurse,
                status=Visit.Status.IN_PROGRESS,
                started_at=timezone.now(),
                start_selfie=start_selfie,
            )
    except IntegrityError:
        raise ServiceError("A visit is already in progress for this booking.") from None
    log_action(actor=nurse, action="nurse.visit_started", target=visit, request=request,
               metadata={"booking_reference": booking.booking_reference})
    return visit


def end_visit(*, booking, nurse, end_selfie=None, notes="", request=None):
    """Finish the nurse's in-progress visit and persist its notes and optional selfie."""
    with transaction.atomic():
        visit = Visit.objects.select_for_update().filter(
            booking=booking, nurse=nurse, status=Visit.Status.IN_PROGRESS
        ).first()
        ensure(visit is not None, "There is no in-progress visit for this booking.")
        check_visit_transition(visit.status, Visit.Status.COMPLETED)
        visit.status = Visit.Status.COMPLETED
        visit.ended_at = timezone.now()
        visit.notes = notes
        if end_selfie is not None:
            visit.end_selfie = end_selfie
        visit.save(update_fields=["status", "ended_at", "notes", "end_selfie", "updated_at"])
    log_action(actor=nurse, action="nurse.visit_ended", target=visit, request=request,
               metadata={"booking_reference": booking.booking_reference})
    return visit
