"""One-time password links and the emails that carry them."""
from dataclasses import dataclass

from django.conf import settings
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.core.exceptions import ValidationError
from django.utils.encoding import force_bytes, force_str
from django.utils.http import base36_to_int, urlsafe_base64_decode, urlsafe_base64_encode

from apps.common.constants import Role
from apps.notifications.services import send_email
from apps.nurses.models import (
    NurseCredential,
    account_email,
    account_name,
    has_account_password,
)
from apps.users.models import User

NEW_ACCOUNT_SUBJECT = "Set your CarePulse password"
RESET_SUBJECT = "Reset your CarePulse password"


class CredentialAwareTokenGenerator(PasswordResetTokenGenerator):
    def _make_hash_value(self, user, timestamp):
        if user.role == Role.NURSE:
            try:
                credential = user.nurse_credentials
            except NurseCredential.DoesNotExist:
                return super()._make_hash_value(user, timestamp)
            return f"{user.pk}{credential.password}{timestamp}{user.is_active}{credential.email}"
        return super()._make_hash_value(user, timestamp)


class PasswordResetLinkTokenGenerator(CredentialAwareTokenGenerator):
    """Tokens for "Forgot password" links: work once and expire after PASSWORD_RESET_LINK_TIMEOUT (1 hour).

    A different salt from Django's default generator, so these tokens and the 3-day "set your first
    password" tokens (new nurse accounts) can never be swapped for each other.
    """

    # Kept from before this file was split out: changing it would break links already emailed.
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
new_account_token_generator = CredentialAwareTokenGenerator()


@dataclass(frozen=True)
class LinkKind:
    """One kind of password email: its wording, its token, and the setting that says how long it lasts."""

    subject: str
    intro: str
    tokens: PasswordResetTokenGenerator
    timeout_setting: str


# new_account (True / False) -> the email to send
LINK_KINDS = {
    True: LinkKind(
        subject=NEW_ACCOUNT_SUBJECT,
        intro="A CarePulse account has been created for you. Open this link to set your password:",
        tokens=new_account_token_generator,
        timeout_setting="PASSWORD_RESET_TIMEOUT",
    ),
    False: LinkKind(
        subject=RESET_SUBJECT,
        intro="We received a request to reset your CarePulse password. Open this link to set a new one:",
        tokens=reset_link_token_generator,
        timeout_setting="PASSWORD_RESET_LINK_TIMEOUT",
    ),
}

_UNITS = ((86400, "day"), (3600, "hour"), (60, "minute"))


def readable_duration(seconds):
    """259200 -> "3 days", 3600 -> "1 hour", 5400 -> "90 minutes": the largest unit that fits exactly."""
    size, name = next(((size, name) for size, name in _UNITS if seconds >= size and seconds % size == 0),
                      (60, "minute"))
    count = max(1, seconds // size)
    return f"{count} {name}{'s' if count != 1 else ''}"


def password_link(user, *, new_account=False):
    """One-time link to the website's set-password page. It stops working once the password changes."""
    uid = urlsafe_base64_encode(force_bytes(str(user.pk)))
    token = LINK_KINDS[new_account].tokens.make_token(user)
    return f"{settings.FRONTEND_URL}/reset-password?uid={uid}&token={token}"


def password_email_body(name, link, *, new_account=False, intro=None, details=""):
    """The text of a password email.

    intro replaces the opening sentence; details (e.g. staff ID, sign-in steps) are added after the link.
    """
    kind = LINK_KINDS[new_account]
    parts = [
        f"Hello {name},",
        f"{intro or kind.intro}\n{link}",
        f"The link works once and expires in {readable_duration(getattr(settings, kind.timeout_setting))}.",
        details.strip(),
        "If you did not expect this email, you can ignore it; your password will not change.",
        "CarePulse",
    ]
    return "\n\n".join(filter(None, parts))


def send_password_email(user, *, new_account=False, intro=None, details=""):
    """Email a one-time set-password / reset link."""
    body = password_email_body(account_name(user), password_link(user, new_account=new_account),
                               new_account=new_account, intro=intro, details=details)
    send_email(to=account_email(user), subject=LINK_KINDS[new_account].subject, body=body)


def user_from_uid(uid):
    try:
        return User.objects.get(pk=force_str(urlsafe_base64_decode(uid)), is_active=True)
    except (TypeError, ValueError, OverflowError, ValidationError, User.DoesNotExist):
        return None


def link_is_valid(user, token):
    """Forgot-password links (1 hour) work for everyone; "set your first password" links (3 days) only for
    accounts that have no password yet."""
    return bool(user) and (
        reset_link_token_generator.check_token(user, token)
        or (not has_account_password(user) and LINK_KINDS[True].tokens.check_token(user, token))
    )
