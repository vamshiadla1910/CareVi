"""Changing an application's status. Who changed it and when is kept in the audit log."""
from apps.common.exceptions import ServiceError
from apps.users.models import AdminProfile, User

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
    reviewer_fields = {
        AdminProfile: {"reviewed_by": None, "reviewed_by_admin": changed_by},
        User: {"reviewed_by": changed_by, "reviewed_by_admin": None},
    }.get(type(changed_by), {})
    values = {"status": new, **fields, **reviewer_fields}
    for name, value in values.items():
        setattr(application, name, value)
    application.save(update_fields=[*values, "updated_at"])
