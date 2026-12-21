"""Changing an application's status. Every change writes one ApplicationStatusHistory row."""
from apps.common.exceptions import ServiceError

from .. import messages
from ..models import ApplicationStatusHistory, NurseApplication


def lock_application(application_id):
    """Re-read the application with a row lock, so two admins cannot act on it at once."""
    try:
        return NurseApplication.objects.select_for_update().get(pk=application_id)
    except NurseApplication.DoesNotExist:
        raise ServiceError(messages.NOT_FOUND) from None


def record_status(application, previous, new, *, changed_by=None, remarks=""):
    ApplicationStatusHistory.objects.create(application=application, previous_status=previous, new_status=new,
                                            changed_by=changed_by, remarks=remarks)


def set_status(application, new, *, changed_by=None, remarks="", **fields):
    """Save the new status (and any extra fields, e.g. rejection_reason) and record it in the history.

    changed_by is the admin; None means the system made the change.
    """
    previous = application.status
    values = {"status": new, **fields, **({"reviewed_by": changed_by} if changed_by else {})}
    for name, value in values.items():
        setattr(application, name, value)
    application.save(update_fields=[*values, "updated_at"])
    record_status(application, previous, new, changed_by=changed_by, remarks=remarks)
