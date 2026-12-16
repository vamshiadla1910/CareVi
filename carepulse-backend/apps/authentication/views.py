"""Thin views: validate input, call a service, shape the response."""
from django.conf import settings
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from apps.common.permissions import IsAdmin
from apps.users.models import User
from apps.users.serializers import ProfileUpdateSerializer, UserSerializer
from apps.users.services import update_profile

from . import services
from .backends import enforce_csrf
from .serializers import (
    ChangePasswordSerializer,
    DirectPasswordResetSerializer,
    ForgotPasswordSerializer,
    LoginSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
)
from .throttles import LoginThrottle, PasswordResetThrottle, RegisterThrottle


class PublicAPIView(APIView):
    """Endpoints used before sign-in: no token is read, so a stale cookie never blocks them."""

    authentication_classes = ()
    permission_classes = (AllowAny,)

    def get_authenticate_header(self, request):
        # Keeps "session ended" errors as 401 (DRF turns them into 403 without this).
        return 'Bearer realm="api"'


def _signed_in(user, remember, status_code=status.HTTP_200_OK):
    response = Response({"success": True, "user": UserSerializer(user).data}, status=status_code)
    services.set_auth_cookies(response, services.issue_session(user, remember), remember)
    return response


@method_decorator(ensure_csrf_cookie, name="get")
class CSRFView(PublicAPIView):
    """GET once on page load: sets the csrftoken cookie the website echoes back in X-CSRFToken."""

    def get(self, request):
        return Response({"success": True})


class RegisterView(PublicAPIView):
    throttle_classes = (RegisterThrottle,)

    def post(self, request):
        s = RegisterSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = services.register_patient(data=s.validated_data, request=request)
        return Response(
            {"success": True, "message": "Account created. Please sign in.", "user": UserSerializer(user).data},
            status=status.HTTP_201_CREATED,
        )


class LoginView(PublicAPIView):
    throttle_classes = (LoginThrottle,)

    def post(self, request):
        s = LoginSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = services.login_with_password(
            identifier=s.validated_data["identifier"], password=s.validated_data["password"], request=request
        )
        return _signed_in(user, s.validated_data["rememberMe"])


class AdminLoginView(PublicAPIView):
    """Admin portal sign-in: patients and nurses are refused before any session cookie is set."""

    throttle_classes = (LoginThrottle,)

    def post(self, request):
        s = LoginSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = services.login_admin(
            identifier=s.validated_data["identifier"], password=s.validated_data["password"], request=request
        )
        return _signed_in(user, s.validated_data["rememberMe"])


class AdminCheckView(APIView):
    """Admin-only endpoint: 200 for a signed-in admin, 403 for patients and nurses, 401 when signed out."""

    permission_classes = (IsAuthenticated, IsAdmin)

    def get(self, request):
        return Response({"success": True, "user": UserSerializer(request.user).data})


class RefreshView(PublicAPIView):
    """Swaps the refresh cookie for a new access cookie (and a rotated refresh cookie)."""

    def post(self, request):
        enforce_csrf(request)
        raw = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH)
        if not raw:
            raise AuthenticationFailed("Your session has ended. Please sign in again.")
        s = TokenRefreshSerializer(data={"refresh": raw})
        try:
            s.is_valid(raise_exception=True)
            new_refresh = RefreshToken(s.validated_data.get("refresh", raw))
        except TokenError:
            raise AuthenticationFailed("Your session has ended. Please sign in again.") from None
        remember = bool(new_refresh.get("remember", False))
        response = Response({"success": True})
        services.set_auth_cookies(response, new_refresh, remember)
        return response


class LogoutView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        services.logout(raw_refresh=request.COOKIES.get(settings.AUTH_COOKIE_REFRESH),
                        user=request.user, request=request)
        response = Response({"success": True})
        services.clear_auth_cookies(response)
        return response

    def handle_exception(self, exc):
        # An expired access cookie must not stop someone signing out.
        if isinstance(exc, AuthenticationFailed):  # includes simplejwt InvalidToken
            services.logout(raw_refresh=self.request.COOKIES.get(settings.AUTH_COOKIE_REFRESH))
            response = Response({"success": True})
            services.clear_auth_cookies(response)
            return response
        return super().handle_exception(exc)


class ForgotPasswordView(PublicAPIView):
    """Emails a one-time 'set a new password' link. The answer is the same whether or not the account exists."""

    throttle_classes = (PasswordResetThrottle,)

    def post(self, request):
        s = ForgotPasswordSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        message = services.request_password_reset(identifier=s.validated_data["identifier"], request=request)
        return Response({"success": True, "message": message})


class DirectForgotPasswordView(PublicAPIView):
    """POST email, new_password, confirm_password: sets a new password for that account (no email sent)."""

    throttle_classes = (PasswordResetThrottle,)

    def post(self, request):
        s = DirectPasswordResetSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        services.reset_password_by_email(email=s.validated_data["email"],
                                         new_password=s.validated_data["new_password"], request=request)
        return Response({"success": True, "message": "Your password has been updated. Please sign in."})


class ResetPasswordView(PublicAPIView):
    """Sets a new password from an emailed link (also used by new nurses to set their first password)."""

    throttle_classes = (PasswordResetThrottle,)

    def post(self, request):
        s = ResetPasswordSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        services.reset_password(uid=s.validated_data["uid"], token=s.validated_data["token"],
                                password=s.validated_data["password"], request=request)
        return Response({"success": True, "message": "Your password has been set. Please sign in."})


class ChangePasswordView(APIView):
    """Signed in: checks the current password, sets the new one, signs out every other device."""

    permission_classes = (IsAuthenticated,)
    throttle_classes = (LoginThrottle,)

    def post(self, request):
        s = ChangePasswordSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        remember = _remember_from_cookie(request)
        user = services.change_password(user=request.user, current_password=s.validated_data["currentPassword"],
                                        new_password=s.validated_data["newPassword"], request=request)
        # All old sessions were revoked; this device gets a fresh one so it stays signed in.
        response = Response({"success": True, "message": "Your password has been changed."})
        services.set_auth_cookies(response, services.issue_session(user, remember), remember)
        return response


def _remember_from_cookie(request):
    raw = request.COOKIES.get(settings.AUTH_COOKIE_REFRESH)
    if not raw:
        return False
    try:
        return bool(RefreshToken(raw).get("remember", False))
    except TokenError:
        return False


class MeView(APIView):
    """GET: the signed-in user's profile. PATCH: change it (JSON, or multipart/form-data with a photo file).

    Always works on request.user: an id sent by the browser is never used.
    """

    permission_classes = (IsAuthenticated,)
    parser_classes = (JSONParser, MultiPartParser, FormParser)

    def get(self, request):
        return Response({"success": True, "user": UserSerializer(_fresh(request.user)).data})

    def patch(self, request):
        s = ProfileUpdateSerializer(data=request.data, context={"request": request})
        s.is_valid(raise_exception=True)
        user = update_profile(user=request.user, data=s.validated_data, request=request)
        return Response({"success": True, "message": "Your profile has been updated.",
                         "user": UserSerializer(_fresh(user)).data})


def _fresh(user):
    """The user with their patient / admin profile loaded from the database (latest saved values)."""
    return User.objects.select_related("patient_profile", "admin_profile").get(pk=user.pk)
