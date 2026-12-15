"""API views for the Catalog app."""
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Service
from .serializers import ServiceSerializer


class ActiveServiceListView(APIView):
    """GET: every active service, for the booking form's "Select Service" list. Anyone can read it."""

    authentication_classes = ()
    permission_classes = (AllowAny,)

    def get(self, request):
        services = Service.objects.filter(is_active=True)
        return Response({"success": True, "count": services.count(),
                         "services": ServiceSerializer(services, many=True).data})
