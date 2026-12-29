"""JWT sessions.

access token   short-lived (15 minutes), sent with every request
refresh token  long-lived (7 days), sent only to /api/v1/auth/, and replaced each time it is used;
               the old one is blacklisted, so a copied token stops working

Both live in HttpOnly cookies, so page scripts (and injected ones) can never read them.
"""
from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.tokens import RefreshToken

from apps.audit.services import log_action
from apps.users.models import User
from apps.users.history import record_patient_account_event

SESSION_ENDED_MESSAGE = "Your session has ended. Please sign in again."


# ---- tokens

def issue_session(user, remember):
    """A new refresh token for this user; its .access_token is the matching access token."""
    refresh = RefreshToken.for_user(user)
    refresh["remember"] = bool(remember)
    refresh["role"] = user.role
    return refresh


def rotate_session(raw_refresh):
    """Swap a valid refresh token for a new one. The old one is blacklisted."""
    serializer = TokenRefreshSerializer(data={"refresh": raw_refresh or ""})
    try:
        valid = serializer.is_valid()
    except (TokenError, AuthenticationFailed, User.DoesNotExist):
        valid = False  # expired, revoked, or the account was switched off or removed
    if not valid:
        raise AuthenticationFailed(SESSION_ENDED_MESSAGE)
    return RefreshToken(serializer.validated_data["refresh"])


def is_remembered(raw_refresh):
    """Did this device tick "Remember me"? False when there is no valid refresh token."""
    try:
        return bool(RefreshToken(raw_refresh or "").get("remember", False))
    except TokenError:
        return False


def end_all_sessions(user):
    """Revoke every refresh token of the user, so other signed-in devices must sign in again."""
    for token in OutstandingToken.objects.filter(user=user, expires_at__gt=timezone.now()):
        BlacklistedToken.objects.get_or_create(token=token)


def logout(*, raw_refresh, user=None, request=None):
    try:
        RefreshToken(raw_refresh or "").blacklist()
    except TokenError:
        pass  # none sent, already expired, or already revoked
    if user is not None and user.is_authenticated:
        with transaction.atomic():
            log_action(actor=user, action="auth.logout", target=user, request=request)
            record_patient_account_event(user, "logout", request=request)


# ---- cookies

def _cookie_options():
    return {"httponly": True, "secure": settings.AUTH_COOKIE_SECURE, "samesite": settings.AUTH_COOKIE_SAMESITE}


def set_auth_cookies(response, refresh, remember):
    lifetimes = settings.SIMPLE_JWT
    refresh_seconds = int(lifetimes["REFRESH_TOKEN_LIFETIME"].total_seconds())
    response.set_cookie(settings.AUTH_COOKIE_ACCESS, str(refresh.access_token), path="/",
                        max_age=int(lifetimes["ACCESS_TOKEN_LIFETIME"].total_seconds()), **_cookie_options())
    # Without "Remember me" the refresh cookie is dropped when the browser closes (max_age=None).
    response.set_cookie(settings.AUTH_COOKIE_REFRESH, str(refresh), path=settings.AUTH_COOKIE_REFRESH_PATH,
                        max_age=refresh_seconds if remember else None, **_cookie_options())


def clear_auth_cookies(response):
    response.delete_cookie(settings.AUTH_COOKIE_ACCESS, path="/", samesite=settings.AUTH_COOKIE_SAMESITE)
    response.delete_cookie(settings.AUTH_COOKIE_REFRESH, path=settings.AUTH_COOKIE_REFRESH_PATH,
                           samesite=settings.AUTH_COOKIE_SAMESITE)
