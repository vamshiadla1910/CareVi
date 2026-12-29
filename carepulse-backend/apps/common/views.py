"""Base views: who may call an endpoint is decided by the class it inherits from."""
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.views import APIView

from apps.authentication.admin_backends import AdminCookieJWTAuthentication
from .permissions import IsAdmin


class PublicAPIView(APIView):
    """Endpoints used before sign-in: no token is read, so a stale cookie never blocks them."""

    authentication_classes = ()
    permission_classes = (AllowAny,)

    def get_authenticate_header(self, request):
        # Keeps "session ended" errors as 401 (DRF turns them into 403 without this).
        return 'Bearer realm="api"'


class AdminAPIView(APIView):
    """Endpoints only a signed-in admin may call."""

    authentication_classes = (AdminCookieJWTAuthentication,)
    permission_classes = (IsAuthenticated, IsAdmin)
