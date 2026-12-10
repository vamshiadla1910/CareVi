"""Thin views: validate input, call a service, shape the response."""
from django.conf import settings
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.serializers import TokenRefreshSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from apps.common.constants import OTPPurpose
from apps.users.serializers import ProfileUpdateSerializer, UserSerializer
from apps.users.services import update_profile

from . import services
from .backends import enforce_csrf
from .serializers import LoginSerializer, OTPRequestSerializer, OTPVerifySerializer, RegisterSerializer
from .throttles import LoginThrottle, OTPRequestThrottle, OTPVerifyThrottle, RegisterThrottle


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


class OTPRequestView(PublicAPIView):
    throttle_classes = (OTPRequestThrottle,)

    def post(self, request):
        s = OTPRequestSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        result = services.request_otp(request=request, **s.validated_data)
        return Response({"success": True, **result})


class OTPVerifyView(PublicAPIView):
    """purpose=register -> returns a short-lived verificationToken for /auth/register.
    purpose=login    -> signs the user in (sets the session cookies)."""

    throttle_classes = (OTPVerifyThrottle,)

    def post(self, request):
        s = OTPVerifySerializer(data=request.data)
        s.is_valid(raise_exception=True)
        data = s.validated_data
        if data["purpose"] == OTPPurpose.LOGIN:
            user = services.login_with_otp(phone=data["phone"], code=data["code"], request=request)
            return _signed_in(user, data["rememberMe"])
        services.verify_otp(phone=data["phone"], purpose=data["purpose"], code=data["code"])
        return Response({
            "success": True,
            "message": "Mobile number verified.",
            "verificationToken": services.make_phone_verification_token(data["phone"]),
            "expiresIn": settings.PHONE_VERIFICATION_TTL_SECONDS,
        })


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


class MeView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        return Response({"success": True, "user": UserSerializer(request.user).data})

    def patch(self, request):
        s = ProfileUpdateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = update_profile(user=request.user, data=s.validated_data, request=request)
        return Response({"success": True, "user": UserSerializer(user).data})
