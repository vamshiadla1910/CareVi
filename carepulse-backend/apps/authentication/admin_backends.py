from django.conf import settings
from django.utils import timezone
from rest_framework.exceptions import AuthenticationFailed

from apps.users.models import AdminProfile

from .backends import CookieJWTAuthentication, enforce_csrf
from .admin_sessions import decode_admin_token, session_for_token


class AdminCookieJWTAuthentication:
    def authenticate_header(self, request):
        return 'Bearer realm="api"'

    def authenticate(self, request):
        raw_token = request.COOKIES.get(settings.ADMIN_AUTH_COOKIE_ACCESS)
        return {
            True: lambda token: self._authenticate_token(request, token),
            False: lambda token: None,
        }[bool(raw_token)](raw_token)

    def _authenticate_token(self, request, raw_token):
        token = decode_admin_token(raw_token, expected_type="admin_access")
        try:
            profile = AdminProfile.objects.get(account_id=token["admin_id"], is_active=True)
        except (AdminProfile.DoesNotExist, KeyError):
            raise AuthenticationFailed("Your session has ended. Please sign in again.") from None
        session_for_token(profile, token, timezone.now())
        enforce_csrf(request)
        return profile, token


class SplitAccountCookieJWTAuthentication:
    def authenticate_header(self, request):
        return 'Bearer realm="api"'

    def authenticate(self, request):
        authenticator = {
            "admin": AdminCookieJWTAuthentication,
            "patient": CookieJWTAuthentication,
        }.get(request.headers.get("X-CareVi-Account"), CookieJWTAuthentication)
        return authenticator().authenticate(request)
