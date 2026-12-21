"""API views for the Catalog app."""
from rest_framework.response import Response

from apps.common.views import PublicAPIView

from .models import Service
from .serializers import ServiceSerializer


class ActiveServiceListView(PublicAPIView):
    """GET: every active service, for the booking form's "Select Service" list. Anyone can read it."""

    def get(self, request):
        services = Service.objects.filter(is_active=True)
        return Response({"success": True, "count": services.count(),
                         "services": ServiceSerializer(services, many=True).data})
