"""Read queries for nurse job applications."""
import uuid

from django.db.models import Count, Q

from .models import OPEN_STATUSES, ApplicationStatus, NurseApplication


def has_open_application(email, phone):
    return (NurseApplication.objects.filter(is_manual=False, status__in=OPEN_STATUSES)
            .filter(Q(email__iexact=email) | Q(phone=phone)).exists())


def status_counts():
    """{"submitted": 3, "shortlisted": 0, ...}: every status, including the empty ones."""
    found = NurseApplication.objects.filter(is_manual=False).order_by().values_list("status").annotate(Count("id"))
    return {**dict.fromkeys(ApplicationStatus.values, 0), **dict(found)}


def applications_for_admin(*, status=None, search=None):
    qs = NurseApplication.objects.filter(is_manual=False).select_related("reviewed_by", "user").order_by("-created_at")
    if status:
        qs = qs.filter(status=status)
    if search:
        search = search.strip()
        qs = qs.filter(Q(full_name__icontains=search) | Q(email__icontains=search)
                       | Q(phone__icontains=search) | Q(job_title__icontains=search)
                       | Q(location__icontains=search))
    return qs


def application_for_applicant(application_id, email):
    """The application only if both the ID and the email match; otherwise None (same answer for both)."""
    try:
        application_id = uuid.UUID(str(application_id))
    except (TypeError, ValueError):
        return None
    return NurseApplication.objects.filter(pk=application_id, is_manual=False, email__iexact=email).first()


def application_detail(application_id):
    return (NurseApplication.objects
            .filter(is_manual=False)
            .select_related("reviewed_by", "user")
            .prefetch_related("email_logs")
            .filter(pk=application_id).first())
