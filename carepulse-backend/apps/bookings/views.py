"""Booking API.

POST  /api/v1/bookings/                    patient   submit an appointment request
GET   /api/v1/bookings/                    admin     all requests (search, filters, pages of 20)
GET   /api/v1/bookings/my-bookings/        patient   my own requests
GET   /api/v1/bookings/<id>/               owner or admin   one booking
PATCH /api/v1/bookings/<id>/status/        admin     approve / reject / cancel / complete, admin notes
POST  /api/v1/bookings/<id>/cancel/        patient   cancel my own pending request
"""
from django.http import Http404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.permissions import IsAdmin, IsPatient

from .filters import BookingFilter
from .permissions import IsBookingOwnerOrAdmin
from .selectors import all_bookings, bookings_of, visible_bookings
from .serializers import BookingCreateSerializer, BookingSerializer, BookingStatusSerializer
from .services import cancel_by_patient, create_booking, update_booking_status


class BookingListCreateView(generics.ListCreateAPIView):
    """GET = admin list of every booking. POST = patient submits a new request."""

    filterset_class = BookingFilter

    def get_permissions(self):
        role = IsPatient if self.request.method == "POST" else IsAdmin
        return [IsAuthenticated(), role()]

    def get_queryset(self):
        return all_bookings()

    def get_serializer_class(self):
        return BookingCreateSerializer if self.request.method == "POST" else BookingSerializer

    def create(self, request, *args, **kwargs):
        s = BookingCreateSerializer(data=request.data, context={"request": request})
        s.is_valid(raise_exception=True)
        booking = create_booking(user=request.user, data=s.validated_data, request=request)
        return Response({
            "success": True,
            "message": f"Your appointment request has been submitted. Reference: {booking.booking_reference}. "
                       "We will review it and update the status soon.",
            "booking": BookingSerializer(booking).data,
        }, status=status.HTTP_201_CREATED)


class MyBookingsView(generics.ListAPIView):
    """The signed-in patient's own bookings, newest first. Optional ?status=PENDING etc."""

    permission_classes = (IsAuthenticated, IsPatient)
    serializer_class = BookingSerializer
    filterset_class = BookingFilter

    def get_queryset(self):
        return bookings_of(self.request.user)


class _OneBookingView(APIView):
    permission_classes = (IsAuthenticated, IsBookingOwnerOrAdmin)

    def get_booking(self, request, pk):
        # Look only among bookings this user may see, so another patient's booking is simply
        # "not found" (404): we do not even reveal that it exists.
        booking = visible_bookings(request.user).filter(pk=pk).first()
        if booking is None:
            raise Http404
        self.check_object_permissions(request, booking)
        return booking


class BookingDetailView(_OneBookingView):
    def get(self, request, pk):
        return Response({"success": True, "booking": BookingSerializer(self.get_booking(request, pk)).data})


class BookingStatusView(_OneBookingView):
    """Admins only. Body: {"status": "APPROVED", "admin_notes": "Nurse will call you."} (either or both)."""

    permission_classes = (IsAuthenticated, IsAdmin)

    def patch(self, request, pk):
        booking = self.get_booking(request, pk)
        s = BookingStatusSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        booking = update_booking_status(booking=booking, admin=request.user,
                                        new_status=s.validated_data.get("status"),
                                        admin_notes=s.validated_data.get("admin_notes"), request=request)
        return Response({"success": True,
                         "message": f"Booking {booking.booking_reference} is now {booking.get_status_display()}.",
                         "booking": BookingSerializer(booking).data})


class BookingCancelView(_OneBookingView):
    """Patients only: cancel their own booking while it is still pending."""

    permission_classes = (IsAuthenticated, IsPatient, IsBookingOwnerOrAdmin)

    def post(self, request, pk):
        booking = cancel_by_patient(booking=self.get_booking(request, pk), user=request.user, request=request)
        return Response({"success": True, "message": f"Booking {booking.booking_reference} has been cancelled.",
                         "booking": BookingSerializer(booking).data})
