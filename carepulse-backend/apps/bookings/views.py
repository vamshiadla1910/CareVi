from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import ServiceRequest
from .serializers import ServiceRequestSerializer
from .permissions import IsPatient
from .selectors import get_service_requests_for_user

class ServiceRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated, IsPatient]

    def get_queryset(self):
        return get_service_requests_for_user(self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            booking = serializer.save()
            return Response({
                "message": "Appointment request submitted successfully! Awaiting clinical approval.",
                "id": booking.id,
                "status": booking.status,
                "patientName": booking.patientName,
                "serviceRequired": booking.serviceRequired,
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class ServiceRequestDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated, IsPatient]
    queryset = ServiceRequest.objects.all()

    def get_queryset(self):
        return get_service_requests_for_user(self.request.user)