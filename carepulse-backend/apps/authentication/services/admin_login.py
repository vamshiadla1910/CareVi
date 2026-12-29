from datetime import datetime, timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.core.exceptions import ValidationError
from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from apps.common.exceptions import ServiceError
from apps.common.rules import ensure
from apps.common.utils import client_ip
from apps.common.validators import normalize_indian_mobile
from apps.users.history import record_admin_history
from apps.users.models import AdminProfile

from apps.authentication.admin_sessions import issue_admin_session

INVALID_ADMIN_LOGIN_MESSAGE = "Invalid email / mobile number or password."


def _normalized_identifier(identifier):
    value = (identifier or "").strip().lower()
    try:
        return normalize_indian_mobile(value)
    except ValidationError:
        return value


def _find_admin(identifier):
    key = _normalized_identifier(identifier)
    return AdminProfile.objects.filter(Q(email__iexact=key) | Q(phone=key)).first()


def _is_locked(profile, ip_address, now):
    window_start = now - timedelta(minutes=settings.LOGIN_LOCKOUT_MINUTES)
    attempts = list(filter(
        lambda entry: datetime.fromisoformat(entry["time"]) >= window_start,
        profile.login_attempts,
    ))
    successful = list(filter(lambda entry: entry["success"], attempts))
    last_success = max(
        map(lambda entry: datetime.fromisoformat(entry["time"]), successful),
        default=None,
    )
    failures = list(filter(
        lambda entry: not entry["success"]
        and (last_success is None or datetime.fromisoformat(entry["time"]) > last_success),
        attempts,
    ))
    ip_failures = len(list(filter(lambda entry: entry["ip_address"] == ip_address, failures)))
    return (
        ip_failures >= settings.LOGIN_MAX_FAILURES
        or len(failures) >= settings.LOGIN_MAX_FAILURES_PER_ACCOUNT
    )


def _request_values(request):
    return {
        True: {
            "ip_address": client_ip(request),
            "user_agent": request.META.get("HTTP_USER_AGENT", "")[:255],
        },
        False: {"ip_address": None, "user_agent": ""},
    }[request is not None]


def _dummy_password_check(raw_password):
    make_password(raw_password)
    return False


def _authenticate_known(profile, password, request, now):
    with transaction.atomic():
        locked = AdminProfile.objects.select_for_update().get(pk=profile.pk)
        request_values = _request_values(request)
        valid_password = locked.check_password(password)
        success = bool(
            locked.is_active
            and valid_password
            and not _is_locked(locked, request_values["ip_address"], now)
        )
        details = {
            "time": now.isoformat(),
            "success": success,
            **request_values,
        }
        locked.login_attempts = (locked.login_attempts + [details])[-50:]
        {
            True: lambda: setattr(locked, "last_login", now),
            False: lambda: None,
        }[success]()
        update_fields = ["login_attempts", "updated_at"]
        {
            True: lambda: update_fields.append("last_login"),
            False: lambda: None,
        }[success]()
        locked.save(update_fields=update_fields)
        record_admin_history(
            account=locked,
            action=("login_success", "login_failed")[not success],
            request=request,
        )
        return locked, success


def _authenticate_unknown(password, request):
    _dummy_password_check(password)
    record_admin_history(account=None, action="login_failed", request=request)
    return None, False


def login_admin(*, identifier, password, remember=False, request=None):
    profile = _find_admin(identifier)
    now = timezone.now()
    exists = profile is not None
    profile, success = {
        True: lambda: _authenticate_known(profile, password, request, now),
        False: lambda: _authenticate_unknown(password, request),
    }[exists]()
    ensure(success, INVALID_ADMIN_LOGIN_MESSAGE, ServiceError)
    return profile, issue_admin_session(profile, remember)
