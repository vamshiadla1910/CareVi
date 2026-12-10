"""Write actions on user accounts."""
from django.db import transaction

from apps.audit.services import log_action


@transaction.atomic
def update_profile(*, user, data, request=None):
    changed = []
    if "fullName" in data:
        user.full_name = data["fullName"].strip()
        changed.append("full_name")
    if "avatar" in data:
        user.avatar = data["avatar"]
        changed.append("avatar")
    if changed:
        user.save(update_fields=changed)
        log_action(actor=user, action="user.profile_updated", target=user, request=request,
                   metadata={"fields": changed})
    return user
