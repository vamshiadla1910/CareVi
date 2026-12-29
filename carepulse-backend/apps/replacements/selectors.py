"""Read queries for nurse replacement requests."""
from django.db.models import Q

from .models import NurseReplacementRequest


def all_replacements(*, status=None, search=None):
    queryset = NurseReplacementRequest.objects.select_related(
        "assignment",
        "booking",
        "booking__service",
        "patient",
        "requested_by",
        "current_nurse",
        "new_nurse",
        "current_nurse__nurse_credentials",
        "new_nurse__nurse_credentials",
    ).order_by("-created_at")
    if status and str(status).lower() not in ("all", ""):
        normalized = str(status).strip().lower().replace(" ", "_")
        if normalized == "pending_review":
            normalized = NurseReplacementRequest.Status.PENDING
        queryset = queryset.filter(status__iexact=normalized)
    if search:
        term = str(search).strip()
        queryset = queryset.filter(
            Q(reference__icontains=term)
            | Q(booking__booking_reference__icontains=term)
            | Q(booking__patient_name__icontains=term)
            | Q(patient__full_name__icontains=term)
            | Q(current_nurse__nurse_credentials__full_name__icontains=term)
            | Q(reason__icontains=term)
        )
    return queryset


def replacements_for_user(user):
    return all_replacements().filter(patient=user)
