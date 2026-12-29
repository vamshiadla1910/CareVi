"""Booking API.

POST  /api/v1/bookings/                    patient   submit an appointment request
GET   /api/v1/bookings/                    admin     all requests (search, filters, pages of 20)
GET   /api/v1/bookings/my-bookings/        patient   my own requests
GET   /api/v1/bookings/<id>/               owner or admin   one booking
PATCH /api/v1/bookings/<id>/status/        admin     approve / reject / cancel / complete, admin notes
POST  /api/v1/bookings/<id>/cancel/        patient   cancel my own pending request
"""
from django.db.models import Q
from django.http import FileResponse, Http404
from django.utils import timezone
from PIL import Image
from rest_framework import generics, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.constants import Role
from apps.common.permissions import IsAdmin, IsNurse, IsPatient
from apps.common.views import AdminAPIView
from apps.nurses.models import account_name

from .filters import BookingFilter
from .models import Visit
from .permissions import IsBookingOwnerOrAdmin
from .selectors import (
    all_bookings,
    assignment_requests_for_nurse,
    booking_for_nurse,
    bookings_for_nurse,
    bookings_of,
    find_booking,
    visible_bookings,
    visits_for_booking,
    visits_for_nurse,
)
from .serializers import (
    AssignNurseSerializer,
    BookingCreateSerializer,
    BookingSerializer,
    BookingStatusSerializer,
    NurseAssignmentDecisionSerializer,
    NurseAssignmentRequestSerializer,
    VisitEndSerializer,
    VisitSerializer,
    VisitStartSerializer,
)
from .services import (
    assign_nurse_to_booking,
    cancel_by_patient,
    create_booking,
    end_visit,
    respond_to_nurse_assignment,
    start_visit,
    update_booking_status,
)


class BookingListCreateView(generics.ListCreateAPIView):
    """GET = admin list of every booking. POST = patient submits a new request."""

    filterset_class = BookingFilter

    def get_permissions(self):
        role = {"POST": IsPatient}.get(self.request.method, IsAdmin)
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
            "booking": BookingSerializer(booking, context={"request": request}).data,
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
        return Response({
            "success": True,
            "booking": BookingSerializer(self.get_booking(request, pk), context={"request": request}).data,
        })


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
                         "booking": BookingSerializer(booking, context={"request": request}).data})


class AdminAssignNurseView(AdminAPIView):
    """POST assigns and PATCH changes the nurse for a paid, approved booking."""

    def _save_assignment(self, request, booking_id, *, allow_reassignment):
        booking = find_booking(booking_id)
        if booking is None:
            raise Http404
        serializer = AssignNurseSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking, was_reassigned = assign_nurse_to_booking(
            booking=booking,
            nurse_identifier=serializer.validated_data["nurse_id"],
            admin=request.user,
            request=request,
            allow_reassignment=allow_reassignment,
        )
        verb = "reassigned" if was_reassigned else "assigned"
        return Response({
            "success": True,
            "message": f"Nurse {account_name(booking.nurse)} {verb} to {booking.booking_reference}.",
            "booking": BookingSerializer(find_booking(booking.pk), context={"request": request}).data,
        })

    def post(self, request, booking_id):
        return self._save_assignment(request, booking_id, allow_reassignment=False)

    def patch(self, request, booking_id):
        return self._save_assignment(request, booking_id, allow_reassignment=True)


class BookingCancelView(_OneBookingView):
    """Patients only: cancel their own booking while it is still pending."""

    permission_classes = (IsAuthenticated, IsPatient, IsBookingOwnerOrAdmin)

    def post(self, request, pk):
        booking = cancel_by_patient(booking=self.get_booking(request, pk), user=request.user, request=request)
        return Response({"success": True, "message": f"Booking {booking.booking_reference} has been cancelled.",
                         "booking": BookingSerializer(booking, context={"request": request}).data})


class NurseOverviewView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)

    def get(self, request):
        bookings = list(bookings_for_nurse(request.user))
        statuses = [
            next(iter(booking.visits.all()), None).status if booking.visits.all() else Visit.Status.NOT_STARTED
            for booking in bookings
        ]
        completed = statuses.count(Visit.Status.COMPLETED)
        in_progress = statuses.count(Visit.Status.IN_PROGRESS)
        return Response({
            "success": True,
            "overview": {
                "totalAssigned": len(bookings),
                "todayPatients": sum(booking.appointment_date == timezone.localdate() for booking in bookings),
                "completedVisits": completed,
                "pendingVisits": statuses.count(Visit.Status.NOT_STARTED),
                "inProgressVisits": in_progress,
            },
        })


class NurseAssignmentRequestsView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)

    def get(self, request):
        requests = assignment_requests_for_nurse(request.user)
        return Response({
            "success": True,
            "count": requests.count(),
            "requests": NurseAssignmentRequestSerializer(
                requests, many=True, context={"request": request}
            ).data,
        })


class NurseAssignmentDecisionView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)

    def post(self, request, assignment_id):
        serializer = NurseAssignmentDecisionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        assignment = respond_to_nurse_assignment(
            assignment_id=assignment_id,
            nurse=request.user,
            decision=serializer.validated_data["decision"],
            request=request,
        )
        return Response({
            "success": True,
            "message": f"Assignment {assignment.get_status_display().lower()}.",
            "assignment": NurseAssignmentRequestSerializer(assignment, context={"request": request}).data,
        })


class NurseAssignedPatientsView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)

    def get(self, request):
        queryset = bookings_for_nurse(request.user)
        search = (request.query_params.get("search") or "").strip()
        if search:
            queryset = queryset.filter(
                Q(patient_name__icontains=search)
                | Q(booking_reference__icontains=search)
                | Q(phone_number__icontains=search)
                | Q(service__name__icontains=search)
            )
        rows = BookingSerializer(queryset, many=True, context={"request": request}).data
        visit_status = (request.query_params.get("visit_status") or "").strip().lower()
        if visit_status and visit_status not in ("all", "all statuses"):
            rows = [row for row in rows if row["visit_status"] == visit_status]
        return Response({"success": True, "count": len(rows), "patients": rows})


class NurseAssignedPatientDetailView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)

    def get(self, request, booking_id):
        booking = booking_for_nurse(booking_id, request.user)
        if booking is None:
            raise Http404
        visits = visits_for_booking(booking)
        return Response({
            "success": True,
            "patient": BookingSerializer(booking, context={"request": request}).data,
            "visits": VisitSerializer(visits, many=True, context={"request": request}).data,
        })


def _nurse_booking_or_404(booking_id, nurse):
    booking = booking_for_nurse(booking_id, nurse)
    if booking is None:
        raise Http404
    return booking


class NurseVisitStartView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    def post(self, request, booking_id):
        booking = _nurse_booking_or_404(booking_id, request.user)
        serializer = VisitStartSerializer(data={
            "start_selfie": request.FILES.get("start_selfie") or request.FILES.get("photo")
        })
        serializer.is_valid(raise_exception=True)
        visit = start_visit(
            booking=booking, nurse=request.user,
            start_selfie=serializer.validated_data["start_selfie"], request=request,
        )
        return Response({
            "success": True, "message": "Visit started.",
            "visit": VisitSerializer(visit, context={"request": request}).data,
        }, status=status.HTTP_201_CREATED)


class NurseVisitEndView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    def post(self, request, booking_id):
        booking = _nurse_booking_or_404(booking_id, request.user)
        serializer = VisitEndSerializer(data={
            "end_selfie": request.FILES.get("end_selfie") or request.FILES.get("photo"),
            "notes": request.data.get("notes", ""),
        })
        serializer.is_valid(raise_exception=True)
        visit = end_visit(
            booking=booking, nurse=request.user,
            end_selfie=serializer.validated_data.get("end_selfie"),
            notes=serializer.validated_data.get("notes", ""), request=request,
        )
        data = VisitSerializer(visit, context={"request": request}).data
        return Response({"success": True, "message": "Visit ended.", "duration": data["duration"], "visit": data})


class NurseVisitListView(generics.ListAPIView):
    permission_classes = (IsAuthenticated, IsNurse)
    serializer_class = VisitSerializer

    def get_queryset(self):
        return visits_for_nurse(self.request.user)


class NurseVisitPhotoView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request, visit_id, kind):
        visit = visits_for_nurse(request.user).filter(pk=visit_id).first() if request.user.role == Role.NURSE else None
        if request.user.role == Role.ADMIN:
            visit = Visit.objects.filter(pk=visit_id).first()
        if visit is None:
            raise Http404
        field = visit.start_selfie if kind == "start" else visit.end_selfie if kind == "end" else None
        if field is None or not field:
            raise Http404
        with field.open("rb") as photo_file:
            image_format = Image.open(photo_file).format
        mime_type = Image.MIME.get(image_format, "application/octet-stream")
        response = FileResponse(field.open("rb"), content_type=mime_type)
        response["Cache-Control"] = "private, no-store"
        response["X-Content-Type-Options"] = "nosniff"
        return response
