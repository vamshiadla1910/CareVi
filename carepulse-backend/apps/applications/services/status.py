"""Changing an application's status. Who changed it and when is kept in the audit log."""
from apps.common.exceptions import ServiceError

from .. import messages
from ..models import NurseApplication


def lock_application(application_id):
    """Re-read the application with a row lock, so two admins cannot act on it at once."""
    try:
        return NurseApplication.objects.select_for_update().get(pk=application_id)
    except NurseApplication.DoesNotExist:
        raise ServiceError(messages.NOT_FOUND) from None


def set_status(application, new, *, changed_by=None, **fields):
    """Save the new status and any extra fields. changed_by: the admin, or None for the system."""
    values = {"status": new, **fields, **({"reviewed_by": changed_by} if changed_by else {})}
    for name, value in values.items():
        setattr(application, name, value)
    application.save(update_fields=[*values, "updated_at"])
