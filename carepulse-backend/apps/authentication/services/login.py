"""Password sign-in for patient and nurse accounts."""
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.contrib.auth.models import update_last_login
from django.core.exceptions import ValidationError
from django.db import transaction
from django.utils import timezone

from apps.audit.services import log_action
from apps.common.exceptions import ServiceError, TooManyRequests
from apps.common.rules import ensure
from apps.common.utils import client_ip
from apps.common.validators import normalize_indian_mobile
from apps.users.history import record_login_history
from apps.users.selectors import user_by_identifier

from ..models import LoginAttempt

INVALID_LOGIN_MESSAGE = "Invalid email / mobile number or password."


def _normalise_identifier(identifier):
    value = (identifier or "").strip().lower()
    try:
        return normalize_indian_mobile(value)
    except ValidationError:
        return value


def _lock_key(user, typed):
    return {
        True: lambda: user.email,
        False: lambda: _normalise_identifier(typed),
    }[user is not None]()


def _request_ip(request):
    return {
        True: lambda: client_ip(request),
        False: lambda: None,
    }[request is not None]()


def is_locked(key, ip):
    """Lock a known identity after repeated failures inside the configured window."""
    window_start = timezone.now() - timedelta(minutes=settings.LOGIN_LOCKOUT_MINUTES)
    attempts = LoginAttempt.objects.filter(identifier=key, created_at__gte=window_start)
    last_success = attempts.filter(success=True).order_by("-created_at").values_list(
        "created_at", flat=True
    ).first()
    failures = attempts.filter(success=False)
    failures = {
        True: lambda: failures.filter(created_at__gt=last_success),
        False: lambda: failures,
    }[last_success is not None]()
    return (
        failures.filter(ip_address=ip).count() >= settings.LOGIN_MAX_FAILURES
        or failures.count() >= settings.LOGIN_MAX_FAILURES_PER_ACCOUNT
    )


def record_attempt(*, key, user, success, request):
    return LoginAttempt.objects.create(
        identifier=key,
        user=user,
        method=LoginAttempt.Method.PASSWORD,
        success=success,
        ip_address=_request_ip(request),
    )


def _password_matches(user, password):
    return {
        True: lambda: user.check_password(password),
        False: lambda: bool(make_password(password) and False),
    }[user is not None]()


def _log_login(user, success, request):
    return log_action(
        actor=user,
        action=("auth.login", "auth.login_failed")[not success],
        target=user,
        request=request,
        metadata={"method": "password"},
    )


def login_with_password(*, identifier, password, request=None):
    user = user_by_identifier(identifier)
    key = _lock_key(user, identifier)
    ip_address = _request_ip(request)
    locked = is_locked(key, ip_address)
    success = bool(user and _password_matches(user, password) and not locked)
    history_writer = {
        True: record_login_history,
        False: lambda account, result, req: None,
    }[user is not None]
    with transaction.atomic():
        record_attempt(key=key, user=user, success=success, request=request)
        history_writer(user, success, request)
        {
            True: lambda: update_last_login(None, user),
            False: lambda: None,
        }[success]()
        _log_login(user, success, request)
    ensure(
        not locked,
        "Too many sign-in attempts. Please try again later or use Forgot password.",
        TooManyRequests,
    )
    ensure(success, INVALID_LOGIN_MESSAGE, ServiceError)
    return user
