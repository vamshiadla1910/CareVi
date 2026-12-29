"""Password sign-in, with a lockout after repeated failures."""
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.contrib.auth.models import update_last_login
from django.core.exceptions import ValidationError
from django.utils import timezone

from apps.audit.services import log_action
from apps.common.constants import Role
from apps.common.exceptions import ServiceError, TooManyRequests
from apps.common.rules import ensure
from apps.common.utils import client_ip
from apps.common.validators import normalize_indian_mobile
from apps.nurses.models import account_email, check_account_password
from apps.users.selectors import user_by_identifier

from ..models import LoginAttempt

INVALID_LOGIN_MESSAGE = "Invalid email / mobile number or password."
ADMIN_ONLY_MESSAGE = "This sign-in is for CarePulse administrators only. Please use the main sign-in page."
LOCKED_MESSAGE = ("Too many failed sign-in attempts. Please try again in {minutes} minutes, "
                  "or use 'Forgot password' to set a new password.")


class AdminOnly(ServiceError):
    status_code = 403
    default_detail = ADMIN_ONLY_MESSAGE


# ---- lockout

def _normalise_identifier(identifier):
    identifier = (identifier or "").strip().lower()
    try:
        return normalize_indian_mobile(identifier)
    except ValidationError:
        return identifier  # an email address, or something that is neither


def _lock_key(user, typed):
    """Failures count per account (email and phone share one counter); unknown identifiers count as typed."""
    return account_email(user) if user else _normalise_identifier(typed)


def is_locked(key, ip):
    """True after too many failures since the last successful sign-in, inside the lockout window.

    LOGIN_MAX_FAILURES from one IP address lock the account for that address only, so a stranger who
    knows someone's email or mobile cannot lock them out. LOGIN_MAX_FAILURES_PER_ACCOUNT from any
    addresses lock the account everywhere (stops guessing spread over many addresses).
    """
    window_start = timezone.now() - timedelta(minutes=settings.LOGIN_LOCKOUT_MINUTES)
    attempts = LoginAttempt.objects.filter(identifier=key, created_at__gte=window_start)
    last_success = attempts.filter(success=True).order_by("-created_at").first()
    if last_success:
        attempts = attempts.filter(created_at__gt=last_success.created_at)
    failures = attempts.filter(success=False)
    return (failures.filter(ip_address=ip).count() >= settings.LOGIN_MAX_FAILURES
            or failures.count() >= settings.LOGIN_MAX_FAILURES_PER_ACCOUNT)


def record_attempt(*, key, user, success, request):
    LoginAttempt.objects.create(identifier=key, user=user, method=LoginAttempt.Method.PASSWORD, success=success,
                                ip_address=client_ip(request) if request else None)


# ---- sign-in

def _password_matches(user, password):
    if user is None:
        make_password(password)  # same work as a real check, so timing does not reveal unknown accounts
        return False
    return check_account_password(user, password)


def login_with_password(*, identifier, password, request=None):
    user = user_by_identifier(identifier)
    key = _lock_key(user, identifier)
    ensure(not is_locked(key, client_ip(request) if request else None),
           LOCKED_MESSAGE.format(minutes=settings.LOGIN_LOCKOUT_MINUTES), TooManyRequests)

    success = _password_matches(user, password)
    record_attempt(key=key, user=user, success=success, request=request)
    if not success:
        log_action(action="auth.login_failed", target=user, request=request, metadata={"method": "password"})
        raise ServiceError(INVALID_LOGIN_MESSAGE)

    update_last_login(None, user)
    log_action(actor=user, action="auth.login", target=user, request=request, metadata={"method": "password"})
    return user


def is_admin_account(user):
    return bool(user and user.is_active and user.role == Role.ADMIN and user.is_staff)


def login_admin(*, identifier, password, request=None):
    """Same checks as login_with_password, then refuses anyone who is not an admin (no session is issued)."""
    user = login_with_password(identifier=identifier, password=password, request=request)
    if not is_admin_account(user):
        log_action(actor=user, action="auth.admin_login_refused", target=user, request=request,
                   metadata={"role": user.role})
        raise AdminOnly(ADMIN_ONLY_MESSAGE)
    return user
