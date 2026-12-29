from django.conf import settings
from rest_framework.response import Response

from apps.common.views import AdminAPIView, PublicAPIView
from apps.users.admin_serializers import (
    AdminAccountSerializer,
    AdminPasswordChangeSerializer,
    AdminProfileUpdateSerializer,
)
from apps.users.admin_services import change_admin_password, update_admin_profile

from .backends import enforce_csrf
from .services.admin_login import login_admin
from .admin_sessions import (
    clear_admin_auth_cookies,
    is_admin_session_remembered,
    issue_admin_session,
    revoke_admin_session,
    rotate_admin_session,
    set_admin_auth_cookies,
)
from .serializers import LoginSerializer
from .throttles import LoginThrottle


class AdminLoginView(PublicAPIView):
    throttle_classes = (LoginThrottle,)

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile, pair = login_admin(
            identifier=serializer.validated_data["identifier"],
            password=serializer.validated_data["password"],
            remember=serializer.validated_data["rememberMe"],
            request=request,
        )
        response = Response({"success": True, "user": AdminAccountSerializer(profile).data})
        set_admin_auth_cookies(response, pair)
        return response


class AdminRefreshView(PublicAPIView):
    def post(self, request):
        enforce_csrf(request)
        pair = rotate_admin_session(request.COOKIES.get(settings.ADMIN_AUTH_COOKIE_REFRESH))
        response = Response({"success": True})
        set_admin_auth_cookies(response, pair)
        return response


class AdminLogoutView(PublicAPIView):
    def post(self, request):
        enforce_csrf(request)
        revoke_admin_session(request.COOKIES.get(settings.ADMIN_AUTH_COOKIE_REFRESH), request=request)
        response = Response({"success": True})
        clear_admin_auth_cookies(response)
        return response


class AdminMeView(AdminAPIView):
    def get(self, request):
        return Response({"success": True, "user": AdminAccountSerializer(request.user).data})

    def patch(self, request):
        serializer = AdminProfileUpdateSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        profile = update_admin_profile(
            account=request.user,
            data=serializer.validated_data,
            request=request,
        )
        return Response({
            "success": True,
            "message": "Your profile has been updated.",
            "user": AdminAccountSerializer(profile).data,
        })


class AdminChangePasswordView(AdminAPIView):
    throttle_classes = (LoginThrottle,)

    def post(self, request):
        serializer = AdminPasswordChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        remember = is_admin_session_remembered(
            request.COOKIES.get(settings.ADMIN_AUTH_COOKIE_REFRESH)
        )
        profile = change_admin_password(
            account=request.user,
            current_password=serializer.validated_data["currentPassword"],
            new_password=serializer.validated_data["newPassword"],
            request=request,
        )
        pair = issue_admin_session(profile, remember)
        response = Response({"success": True, "message": "Your password has been changed."})
        set_admin_auth_cookies(response, pair)
        return response
