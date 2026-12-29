"""Forgot, reset and change password."""
import logging

from django.db import transaction

from apps.audit.services import log_action
from apps.common.exceptions import ServiceError
from apps.common.rules import ensure
from apps.users.models import User
from apps.users.selectors import user_by_identifier
from apps.users.history import record_patient_account_event

from ..serializers import check_password_rules
from .login import record_attempt
from .password_links import link_is_valid, send_password_email, user_from_uid
from .sessions import end_all_sessions

logger = logging.getLogger("carepulse")

# Same answer whether or not the account exists, so nobody can learn who is registered.
FORGOT_PASSWORD_MESSAGE = "If that account exists, we sent a password reset link."
INVALID_LINK_MESSAGE = "This password link is invalid or has expired. Please request a new one."


def _apply_new_password(user, password, field, request=None, history_action="password_reset"):
    check_password_rules(password, user, field=field)
    with transaction.atomic():
        user.set_password(password)  # stores a salted hash, never the password itself
        user.save(update_fields=["password"])
        end_all_sessions(user)
        record_patient_account_event(user, history_action, request=request, field_name="password")


def request_password_reset(*, identifier, request=None):
    """Always returns the same message, so the form cannot reveal which accounts exist."""
    user = user_by_identifier(identifier)
    if user:
        try:
            send_password_email(user)
        except Exception:  # noqa: BLE001 - mail server problems must not reveal the account exists
            logger.exception("Password reset email could not be sent")
        log_action(action="auth.password_reset_requested", target=user, request=request)
    return FORGOT_PASSWORD_MESSAGE


def reset_password(*, uid, token, password, request=None):
    user = user_from_uid(uid)
    ensure(link_is_valid(user, token), INVALID_LINK_MESSAGE)
    _apply_new_password(user, password, field="password", request=request)
    # Proving ownership of the email ends any sign-in lockout on the account.
    record_attempt(key=user.email, user=user, success=True, request=request)
    log_action(actor=user, action="auth.password_reset", target=user, request=request)
    return user


def reset_password_by_email(*, email, new_password, request=None):
    """Forgot password without email verification (chosen by the project owner on 16 Dec 2026):
    sets a new password for the account with this email. Anyone who knows the email can do this.

    Only the password changes (email, role and profile stay the same). Every signed-in device is
    signed out, any sign-in lockout is cleared, and an audit entry is written.
    """
    user = User.objects.filter(email__iexact=email, is_active=True).first()
    ensure(user, "No account found with this email address.")
    _apply_new_password(user, new_password, field="new_password", request=request)
    record_attempt(key=user.email, user=user, success=True, request=request)
    log_action(actor=user, action="auth.password_reset_direct", target=user, request=request)
    return user


def change_password(*, user, current_password, new_password, request=None):
    if not user.check_password(current_password):
        with transaction.atomic():
            log_action(actor=user, action="auth.password_change_failed", target=user, request=request)
            record_patient_account_event(user, "password_change_failed", request=request, field_name="password")
        raise ServiceError("Your current password is incorrect.")
    _apply_new_password(
        user,
        new_password,
        field="newPassword",
        request=request,
        history_action="password_changed",
    )
    log_action(actor=user, action="auth.password_changed", target=user, request=request)
    return user
