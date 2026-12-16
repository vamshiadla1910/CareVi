"""Registration, password login, password reset/change, and token cookies."""
import logging
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.contrib.auth.models import update_last_login
from django.contrib.auth.tokens import PasswordResetTokenGenerator, default_token_generator
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import IntegrityError, transaction
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import base36_to_int, urlsafe_base64_decode, urlsafe_base64_encode
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken

from apps.audit.services import log_action
from apps.common.constants import Role
from apps.common.exceptions import ServiceError, TooManyRequests
from apps.common.utils import client_ip
from apps.common.validators import normalize_indian_mobile
from apps.notifications.channels.email import send_email
from apps.patients.services import create_patient_profile
from apps.users.models import User
from apps.users.selectors import email_is_registered, phone_is_registered, user_by_identifier

from .models import LoginAttempt
from .serializers import check_password_rules

logger = logging.getLogger("carepulse")


# ---------------------------------------------------------------- registration

def register_patient(*, data, request=None):
    phone = data["phone"]
    email = data["email"]
    if email_is_registered(email):
        raise ServiceError("An account with this email address already exists. Please sign in.")
    if phone_is_registered(phone):
        raise ServiceError("This mobile number is already registered. Please sign in.")

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                email=email,
                phone=phone,
                password=data["password"],
                full_name=data["fullName"],
                avatar=data.get("avatar", ""),
                role=Role.PATIENT,
            )
            create_patient_profile(user=user)
    except IntegrityError:
        raise ServiceError("An account with this email or mobile number already exists.") from None

    log_action(actor=user, action="user.registered", target=user, request=request,
               metadata={"role": Role.PATIENT})
    return user


# ---------------------------------------------------------------- login

def _normalise_identifier(identifier):
    identifier = (identifier or "").strip()
    if "@" in identifier:
        return identifier.lower()
    try:
        return normalize_indian_mobile(identifier)
    except Exception:
        return identifier.lower()


LOCKED_MESSAGE = ("Too many failed sign-in attempts. Please try again in {minutes} minutes, "
                  "or use 'Forgot password' to set a new password.")


def _ensure_not_locked(key, ip):
    """Failures since the last successful sign-in, inside the lockout window.

    LOGIN_MAX_FAILURES from one IP address lock the account for that address only, so a stranger who
    knows someone's email or mobile cannot lock them out. LOGIN_MAX_FAILURES_PER_ACCOUNT from any
    addresses lock the account everywhere (stops guessing spread over many addresses).
    """
    window_start = timezone.now() - timedelta(minutes=settings.LOGIN_LOCKOUT_MINUTES)
    attempts = LoginAttempt.objects.filter(identifier=key, created_at__gte=window_start)
    last_ok = attempts.filter(success=True).order_by("-created_at").first()
    if last_ok:
        attempts = attempts.filter(created_at__gt=last_ok.created_at)
    failures = attempts.filter(success=False)
    if (failures.filter(ip_address=ip).count() >= settings.LOGIN_MAX_FAILURES
            or failures.count() >= settings.LOGIN_MAX_FAILURES_PER_ACCOUNT):
        raise TooManyRequests(LOCKED_MESSAGE.format(minutes=settings.LOGIN_LOCKOUT_MINUTES))


def _record_attempt(*, key, user, method, success, request):
    LoginAttempt.objects.create(identifier=key, user=user, method=method, success=success,
                                ip_address=client_ip(request) if request else None)


def _lock_key(user, typed):
    """Failures count per account (email and phone share one counter); unknown identifiers count as typed."""
    return user.email if user is not None else _normalise_identifier(typed)


def login_with_password(*, identifier, password, request=None):
    user = user_by_identifier(identifier)
    key = _lock_key(user, identifier)
    _ensure_not_locked(key, client_ip(request) if request else None)
    if user is None:
        make_password(password)  # same work as a real check, so timing does not reveal unknown accounts
        ok = False
    else:
        ok = user.check_password(password)
    _record_attempt(key=key, user=user, method=LoginAttempt.Method.PASSWORD, success=ok, request=request)
    if not ok:
        log_action(action="auth.login_failed", target=user, request=request, metadata={"method": "password"})
        raise ServiceError("Invalid email / mobile number or password.")
    update_last_login(None, user)
    log_action(actor=user, action="auth.login", target=user, request=request, metadata={"method": "password"})
    return user


ADMIN_ONLY_MESSAGE = "This sign-in is for CarePulse administrators only. Please use the main sign-in page."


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


class AdminOnly(ServiceError):
    status_code = 403
    default_detail = ADMIN_ONLY_MESSAGE


# ---------------------------------------------------------------- forgot / reset / change password

# Same answer whether or not the account exists, so nobody can learn who is registered.
FORGOT_PASSWORD_MESSAGE = "If that account exists, we sent a password reset link."
INVALID_LINK_MESSAGE = "This password link is invalid or has expired. Please request a new one."


class PasswordResetLinkTokenGenerator(PasswordResetTokenGenerator):
    """Tokens for "Forgot password" links: work once and expire after PASSWORD_RESET_LINK_TIMEOUT (1 hour).

    A different salt from Django's default generator, so these tokens and the 3-day "set your first
    password" tokens (new nurse accounts) can never be swapped for each other.
    """

    key_salt = "carepulse.authentication.PasswordResetLinkTokenGenerator"

    def check_token(self, user, token):
        if not super().check_token(user, token):  # wrong, already used, or older than the 3-day maximum
            return False
        try:
            issued = base36_to_int(token.split("-")[0])
        except ValueError:
            return False
        return (self._num_seconds(self._now()) - issued) <= settings.PASSWORD_RESET_LINK_TIMEOUT


reset_link_token_generator = PasswordResetLinkTokenGenerator()


def password_link(user, *, new_account=False):
    """One-time link to the website's set-password page. It stops working once the password changes."""
    generator = default_token_generator if new_account else reset_link_token_generator
    uid = urlsafe_base64_encode(force_bytes(str(user.pk)))
    token = generator.make_token(user)
    return f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"


def _link_is_valid(user, token):
    """Forgot-password links (1 hour) for everyone; "set your first password" links (3 days) only for
    accounts that have no password yet."""
    if reset_link_token_generator.check_token(user, token):
        return True
    return not user.has_usable_password() and default_token_generator.check_token(user, token)


def send_password_email(user, *, new_account=False):
    link = password_link(user, new_account=new_account)
    if new_account:
        days = max(1, settings.PASSWORD_RESET_TIMEOUT // 86400)
        expiry = f"{days} day{'s' if days != 1 else ''}"
        subject = "Set your CarePulse password"
        intro = "A CarePulse account has been created for you. Open this link to set your password:"
    else:
        minutes = max(1, settings.PASSWORD_RESET_LINK_TIMEOUT // 60)
        expiry = f"{minutes // 60} hour{'s' if minutes // 60 != 1 else ''}" if minutes % 60 == 0 else f"{minutes} minutes"
        subject = "Reset your CarePulse password"
        intro = "We received a request to reset your CarePulse password. Open this link to set a new one:"
    body = (f"Hello {user.full_name},\n\n{intro}\n{link}\n\n"
            f"The link works once and expires in {expiry}.\n"
            "If you did not expect this email, you can ignore it; your password will not change.\n\n"
            "CarePulse")
    send_email(to=user.email, subject=subject, body=body)


def request_password_reset(*, identifier, request=None):
    """Always returns the same message, so the form cannot reveal which accounts exist."""
    user = user_by_identifier(identifier)
    if user is not None:
        try:
            send_password_email(user)
        except Exception:  # noqa: BLE001 - mail server problems must not reveal the account exists
            logger.exception("Password reset email could not be sent")
        log_action(action="auth.password_reset_requested", target=user, request=request)
    return FORGOT_PASSWORD_MESSAGE


def _user_from_uid(uid):
    try:
        return User.objects.get(pk=force_str(urlsafe_base64_decode(uid)), is_active=True)
    except (TypeError, ValueError, OverflowError, DjangoValidationError, User.DoesNotExist):
        return None


def _apply_new_password(user, password, field):
    check_password_rules(password, user, field=field)
    user.set_password(password)
    user.save(update_fields=["password"])
    end_all_sessions(user)


def end_all_sessions(user):
    """Revoke every refresh token of the user, so other signed-in devices must sign in again."""
    for token in OutstandingToken.objects.filter(user=user, expires_at__gt=timezone.now()):
        BlacklistedToken.objects.get_or_create(token=token)


def reset_password(*, uid, token, password, request=None):
    user = _user_from_uid(uid)
    if user is None or not _link_is_valid(user, token):
        raise ServiceError(INVALID_LINK_MESSAGE)
    _apply_new_password(user, password, field="password")
    # Proving ownership of the email ends any sign-in lockout on the account.
    _record_attempt(key=user.email, user=user, method=LoginAttempt.Method.PASSWORD, success=True, request=request)
    log_action(actor=user, action="auth.password_reset", target=user, request=request)
    return user


def reset_password_by_email(*, email, new_password, request=None):
    """Forgot password without email verification (chosen by the project owner on 16 Dec 2026):
    sets a new password for the account with this email. Anyone who knows the email can do this.

    Only the password changes (email, role and profile stay the same). Every signed-in device is
    signed out, any sign-in lockout is cleared, and an audit entry is written.
    """
    user = User.objects.filter(email__iexact=email, is_active=True).first()
    if user is None:
        raise ServiceError("No account found with this email address.")
    _apply_new_password(user, new_password, field="new_password")
    _record_attempt(key=user.email, user=user, method=LoginAttempt.Method.PASSWORD, success=True, request=request)
    log_action(actor=user, action="auth.password_reset_direct", target=user, request=request)
    return user


def change_password(*, user, current_password, new_password, request=None):
    if not user.check_password(current_password):
        log_action(actor=user, action="auth.password_change_failed", target=user, request=request)
        raise ServiceError("Your current password is incorrect.")
    _apply_new_password(user, new_password, field="newPassword")
    log_action(actor=user, action="auth.password_changed", target=user, request=request)
    return user


# ---------------------------------------------------------------- tokens and cookies

def _cookie_kwargs():
    return {"httponly": True, "secure": settings.AUTH_COOKIE_SECURE, "samesite": settings.AUTH_COOKIE_SAMESITE}


def set_auth_cookies(response, refresh, remember):
    jwt = settings.SIMPLE_JWT
    response.set_cookie(settings.AUTH_COOKIE_ACCESS, str(refresh.access_token), path="/",
                        max_age=int(jwt["ACCESS_TOKEN_LIFETIME"].total_seconds()), **_cookie_kwargs())
    response.set_cookie(settings.AUTH_COOKIE_REFRESH, str(refresh), path=settings.AUTH_COOKIE_REFRESH_PATH,
                        max_age=int(jwt["REFRESH_TOKEN_LIFETIME"].total_seconds()) if remember else None,
                        **_cookie_kwargs())


def clear_auth_cookies(response):
    response.delete_cookie(settings.AUTH_COOKIE_ACCESS, path="/", samesite=settings.AUTH_COOKIE_SAMESITE)
    response.delete_cookie(settings.AUTH_COOKIE_REFRESH, path=settings.AUTH_COOKIE_REFRESH_PATH,
                           samesite=settings.AUTH_COOKIE_SAMESITE)


def issue_session(user, remember):
    refresh = RefreshToken.for_user(user)
    refresh["remember"] = bool(remember)
    refresh["role"] = user.role
    return refresh


def logout(*, raw_refresh, user=None, request=None):
    if raw_refresh:
        try:
            RefreshToken(raw_refresh).blacklist()
        except TokenError:
            pass  # already expired or revoked
    if user is not None and user.is_authenticated:
        log_action(actor=user, action="auth.logout", target=user, request=request)
