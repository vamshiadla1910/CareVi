"""log_action(): every sensitive action calls this."""
from apps.common.utils import client_ip
from apps.users.models import AdminProfile, User

from .models import AuditLog


def log_action(*, action, actor=None, target=None, request=None, metadata=None):
    actor_fields = {
        User: {"actor": actor, "admin_actor": None},
        AdminProfile: {"actor": None, "admin_actor": actor},
    }.get(type(actor), {"actor": None, "admin_actor": None})
    target_fields = {
        True: lambda: {"target_type": target._meta.label, "target_id": str(target.pk)},
        False: lambda: {"target_type": "", "target_id": ""},
    }[target is not None]()
    request_fields = {
        True: lambda: {"ip_address": client_ip(request),
                       "user_agent": request.META.get("HTTP_USER_AGENT", "")[:255]},
        False: lambda: {"ip_address": None, "user_agent": ""},
    }[request is not None]()
    return AuditLog.objects.create(
        **actor_fields,
        action=action,
        **target_fields,
        **request_fields,
        metadata=metadata or {},
    )
