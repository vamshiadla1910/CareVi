"""Separate admin cookie-session lifecycle."""
import uuid
from datetime import datetime

from django.conf import settings
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.state import token_backend

from apps.users.history import record_admin_history
from apps.users.models import AdminProfile

SESSION_ENDED_MESSAGE = "Your session has ended. Please sign in again."


def _session_expiry(entry):
    return datetime.fromisoformat(entry["expiry"])


def _active_sessions(entries, now):
    return list(filter(lambda entry: _session_expiry(entry) > now, entries))


def _revoke_entry(entry, token_id):
    return {
        True: lambda: {**entry, "revoked": True},
        False: lambda: entry,
    }[entry["token_id"] == token_id]()


def _payload(profile, session_id, token_type, created, expiry, remember):
    return {
        "token_type": token_type,
        "admin_id": str(profile.account_id),
        "session_id": session_id,
        "jti": uuid.uuid4().hex,
        "iat": int(created.timestamp()),
        "exp": int(expiry.timestamp()),
        "remember": bool(remember),
    }


def _encode_pair(profile, session_id, created, remember):
    access_expiry = created + settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"]
    refresh_expiry = created + settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]
    return {
        "access": token_backend.encode(
            _payload(profile, session_id, "admin_access", created, access_expiry, remember)
        ),
        "refresh": token_backend.encode(
            _payload(profile, session_id, "admin_refresh", created, refresh_expiry, remember)
        ),
        "remember": bool(remember),
    }


def _issue_locked(profile, remember, now):
    session_id = uuid.uuid4().hex
    expiry = now + settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"]
    entries = _active_sessions(profile.sessions, now)
    entries.append({
        "token_id": session_id,
        "created": now.isoformat(),
        "expiry": expiry.isoformat(),
        "revoked": False,
    })
    profile.sessions = entries
    profile.save(update_fields=["sessions", "updated_at"])
    return _encode_pair(profile, session_id, now, remember)


def issue_admin_session(profile, remember):
    with transaction.atomic():
        locked = AdminProfile.objects.select_for_update().get(pk=profile.pk)
        return _issue_locked(locked, remember, timezone.now())


def decode_admin_token(raw_token, expected_type):
    try:
        token = token_backend.decode(raw_token, verify=True)
    except TokenError:
        raise AuthenticationFailed(SESSION_ENDED_MESSAGE) from None
    {
        True: lambda: token,
        False: lambda: (_ for _ in ()).throw(AuthenticationFailed(SESSION_ENDED_MESSAGE)),
    }[token.get("token_type") == expected_type]()
    return token


def is_admin_session_remembered(raw_refresh):
    try:
        token = decode_admin_token(raw_refresh or "", expected_type="admin_refresh")
    except AuthenticationFailed:
        return False
    return bool(token.get("remember", False))


def session_for_token(profile, token, now):
    session_id = token.get("session_id")
    session = next(
        filter(lambda entry: entry["token_id"] == session_id, profile.sessions),
        None,
    )
    valid = bool(
        session
        and not session["revoked"]
        and _session_expiry(session) > now
        and str(profile.account_id) == token.get("admin_id")
        and profile.is_active
    )
    {
        True: lambda: session,
        False: lambda: (_ for _ in ()).throw(AuthenticationFailed(SESSION_ENDED_MESSAGE)),
    }[valid]()
    return session


def rotate_admin_session(raw_refresh):
    token = decode_admin_token(raw_refresh or "", expected_type="admin_refresh")
    try:
        with transaction.atomic():
            profile = AdminProfile.objects.select_for_update().get(
                account_id=token["admin_id"], is_active=True
            )
            current = session_for_token(profile, token, timezone.now())
            now = timezone.now()
            sessions = _active_sessions(profile.sessions, now)
            revoked_sessions = list(map(lambda entry: _revoke_entry(entry, current["token_id"]), sessions))
            profile.sessions = revoked_sessions
            profile.save(update_fields=["sessions", "updated_at"])
            pair = _issue_locked(profile, token.get("remember", False), now)
            return pair
    except (AdminProfile.DoesNotExist, KeyError):
        raise AuthenticationFailed(SESSION_ENDED_MESSAGE) from None


def revoke_admin_session(raw_refresh, request=None):
    try:
        token = decode_admin_token(raw_refresh or "", expected_type="admin_refresh")
        with transaction.atomic():
            profile = AdminProfile.objects.select_for_update().get(account_id=token["admin_id"])
            current = session_for_token(profile, token, timezone.now())
            profile.sessions = list(map(
                lambda entry: _revoke_entry(entry, current["token_id"]),
                _active_sessions(profile.sessions, timezone.now()),
            ))
            profile.save(update_fields=["sessions", "updated_at"])
            record_admin_history(account=profile, action="logout", request=request)
            return profile
    except (AdminProfile.DoesNotExist, AuthenticationFailed, KeyError):
        return None


def set_admin_auth_cookies(response, pair):
    options = {
        "httponly": True,
        "secure": settings.AUTH_COOKIE_SECURE,
        "samesite": settings.AUTH_COOKIE_SAMESITE,
    }
    refresh_max_age = {
        True: int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds()),
        False: None,
    }[pair["remember"]]
    response.set_cookie(
        settings.ADMIN_AUTH_COOKIE_ACCESS,
        pair["access"],
        path="/",
        max_age=int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds()),
        **options,
    )
    response.set_cookie(
        settings.ADMIN_AUTH_COOKIE_REFRESH,
        pair["refresh"],
        path=settings.ADMIN_AUTH_COOKIE_REFRESH_PATH,
        max_age=refresh_max_age,
        **options,
    )


def clear_admin_auth_cookies(response):
    response.delete_cookie(
        settings.ADMIN_AUTH_COOKIE_ACCESS,
        path="/",
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )
    response.delete_cookie(
        settings.ADMIN_AUTH_COOKIE_REFRESH,
        path=settings.ADMIN_AUTH_COOKIE_REFRESH_PATH,
        samesite=settings.AUTH_COOKIE_SAMESITE,
    )
