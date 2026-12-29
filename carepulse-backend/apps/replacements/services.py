"""Business logic for requesting and resolving nurse replacements."""
import uuid

from django.db import IntegrityError, transaction
from django.http import Http404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied

from apps.audit.services import log_action
from apps.bookings.models import Booking, NurseAssignment
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure
from apps.nurses.selectors import available_nurses

from .models import NurseReplacementRequest
from .transitions import check_replacement_decision


def _resolve_new_nurse(identifier):
    text = str(identifier or "").strip()
    ensure(text, "new_nurse_id is required.")
    nurses = available_nurses()
    try:
        nurse_uuid = uuid.UUID(text)
    except ValueError:
        nurse = nurses.filter(nurse_credentials__nurse_id__iexact=text).first()
    else:
        nurse = nurses.filter(pk=nurse_uuid).first()
    ensure(nurse is not None, "Replacement nurse account not found or unavailable.")
    return nurse


def create_replacement_request(*, user, data, request=None):
    """Create one request for the patient's own active nurse assignment."""
    from apps.bookings.selectors import find_booking

    booking = find_booking(data["booking_id"])
    if booking is None:
        raise Http404("Booking not found.")
    if booking.user_id != user.id:
        raise PermissionDenied("You can only request a replacement for your own booking.")

    try:
        with transaction.atomic():
            booking = Booking.objects.select_for_update().get(pk=booking.pk)
            assignment = NurseAssignment.objects.select_for_update().filter(
                booking=booking, nurse_id=booking.nurse_id, is_active=True
            ).first()
            ensure(assignment is not None, "No active nurse assignment exists for this booking.")
            replacement = NurseReplacementRequest.objects.create(
                assignment=assignment,
                booking=booking,
                patient=booking.user,
                current_nurse_id=assignment.nurse_id,
                requested_by=user,
                reason=data["reason"],
            )
    except IntegrityError:
        raise ServiceError("A replacement request is already pending for this assignment.") from None

    log_action(actor=user, action="replacement.requested", target=replacement, request=request,
               metadata={"reference": replacement.reference, "booking_reference": booking.booking_reference})
    return replacement


def approve_replacement(*, replacement, new_nurse_identifier, admin, admin_note="", request=None):
    """End the old assignment and atomically create the approved replacement assignment."""
    with transaction.atomic():
        rep = NurseReplacementRequest.objects.select_for_update().select_related("assignment").get(pk=replacement.pk)
        check_replacement_decision(rep.status)
        booking = Booking.objects.select_for_update().select_related("user").get(pk=rep.booking_id)
        assignment = NurseAssignment.objects.select_for_update().get(pk=rep.assignment_id)
        ensure(assignment.is_active and assignment.nurse_id == booking.nurse_id,
               "This replacement request is no longer for the active nurse assignment.")
        new_nurse = _resolve_new_nurse(new_nurse_identifier)
        ensure(assignment.nurse_id != new_nurse.id,
               "Please select a different nurse from the currently assigned nurse.")

        now = timezone.now()
        assignment.is_active = False
        assignment.ended_at = now
        assignment.save(update_fields=["is_active", "ended_at", "updated_at"])
        NurseAssignment.objects.create(
            booking=booking, nurse=new_nurse, assigned_by=admin, assigned_at=now
        )
        booking.nurse = new_nurse
        booking.assigned_at = now
        booking.assigned_by = admin
        booking.save(update_fields=["nurse", "assigned_at", "assigned_by", "updated_at"])

        rep.new_nurse = new_nurse
        rep.admin_note = admin_note.strip()
        rep.status = NurseReplacementRequest.Status.COMPLETED
        rep.save(update_fields=["new_nurse", "admin_note", "status", "updated_at"])
    log_action(actor=admin, action="replacement.approved", target=rep, request=request,
               metadata={"reference": rep.reference, "new_nurse_id": str(new_nurse.id)})
    return rep


def reject_replacement(*, replacement, admin, admin_note="", request=None):
    with transaction.atomic():
        rep = NurseReplacementRequest.objects.select_for_update().get(pk=replacement.pk)
        check_replacement_decision(rep.status)
        rep.status = NurseReplacementRequest.Status.REJECTED
        rep.admin_note = admin_note.strip()
        rep.save(update_fields=["status", "admin_note", "updated_at"])
    log_action(actor=admin, action="replacement.rejected", target=rep, request=request,
               metadata={"reference": rep.reference})
    return rep


def delete_replacement_by_patient(*, replacement, user, request=None):
    with transaction.atomic():
        replacement = NurseReplacementRequest.objects.select_for_update().get(pk=replacement.pk)
        if replacement.patient_id != user.id:
            raise PermissionDenied("You can only withdraw your own replacement request.")
        ensure(replacement.status == NurseReplacementRequest.Status.PENDING,
               "Only pending replacement requests can be deleted.")
        reference = replacement.reference
        replacement.delete()
    log_action(actor=user, action="replacement.deleted", target=None, request=request,
               metadata={"reference": reference})
