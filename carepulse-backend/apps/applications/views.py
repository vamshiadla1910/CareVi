"""API views for nurse job applications.

POST   /api/v1/applications/                     public: submit an application (multipart, with résumé)
GET    /api/v1/applications/?status=&search=     admin: list applications
GET    /api/v1/applications/<id>/                admin: one application with its email log
PATCH  /api/v1/applications/<id>/status/         admin: shortlisted / rejected / approved, and email the applicant
GET    /api/v1/applications/<id>/email-preview/?status=   admin: the email that status would send
POST   /api/v1/applications/track/                public: applicant checks status (application ID + email)
POST   /api/v1/applications/<id>/resend-email/   admin: send the email of the current status again
GET    /api/v1/applications/<id>/resume/         admin: download the résumé
"""
from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import NotFound
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.audit.services import log_action
from apps.common.permissions import IsAdmin
from apps.common.rules import ensure
from apps.common.views import AdminAPIView, PublicAPIView

from . import messages, services
from .models import NurseApplication
from .selectors import application_detail, application_for_applicant, applications_for_admin, status_counts
from .serializers import (
    ApplicationDetailSerializer,
    ApplicationListFilterSerializer,
    ApplicationSerializer,
    ApplicationSubmitSerializer,
    ApplicationTrackSerializer,
    EmailPreviewQuerySerializer,
    NurseCredentialsSerializer,
    StatusChangeSerializer,
    TrackRequestSerializer,
)
from .throttles import ApplicationTrackThrottle, JobApplicationThrottle


def _detail(application):
    """The application re-read with its emails and account, as the admin dashboard shows it."""
    return ApplicationDetailSerializer(application_detail(application.pk)).data


class ApplicationListCreateView(APIView):
    """POST is the public application form; every other method is for admins only."""

    parser_classes = (MultiPartParser, FormParser, JSONParser)

    # method -> (permissions, rate limits); anything not listed is admin only
    ACCESS = {"POST": ((AllowAny,), (JobApplicationThrottle,))}
    ADMIN_ACCESS = ((IsAuthenticated, IsAdmin), ())

    def _access(self):
        return self.ACCESS.get(self.request.method, self.ADMIN_ACCESS)

    def get_authenticators(self):
        # The public form reads no token, so a stale sign-in cookie never blocks an application.
        return [] if self.request.method in self.ACCESS else super().get_authenticators()

    def get_permissions(self):
        return [permission() for permission in self._access()[0]]

    def get_throttles(self):
        return [throttle() for throttle in self._access()[1]]

    def get_authenticate_header(self, request):
        return 'Bearer realm="api"'

    def post(self, request):
        s = ApplicationSubmitSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        application = services.submit_application(data=s.validated_data, resume=s.validated_data["resume"],
                                                  request=request)
        return Response(
            {"success": True,
             "message": messages.SUBMITTED,
             "application": {"id": str(application.id), "status": application.status,
                             "statusLabel": application.get_status_display()}},
            status=status.HTTP_201_CREATED,
        )

    def get(self, request):
        f = ApplicationListFilterSerializer(data=request.query_params)
        f.is_valid(raise_exception=True)
        qs = applications_for_admin(status=f.validated_data.get("status"), search=f.validated_data.get("search"))
        return Response({"success": True, "count": qs.count(), "statusCounts": status_counts(),
                         "applications": ApplicationSerializer(qs, many=True).data})


class ApplicationTrackView(PublicAPIView):
    """Public Track Application. POST (not GET) so the email never ends up in URLs or server logs.

    A wrong ID and a wrong email give the same answer, so the page cannot be used to find out which
    applications exist or which email belongs to one. Rate limited per IP address.
    """

    throttle_classes = (ApplicationTrackThrottle,)

    def post(self, request):
        s = TrackRequestSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        application = application_for_applicant(s.validated_data["applicationId"], s.validated_data["email"])
        ensure(application, messages.TRACK_NOT_FOUND)
        return Response({"success": True, "application": ApplicationTrackSerializer(application).data})


class ApplicationDetailView(AdminAPIView):
    def get(self, request, pk):
        application = get_object_or_404(NurseApplication, pk=pk, is_manual=False)
        return Response({"success": True, "application": _detail(application)})


class ApplicationStatusView(AdminAPIView):
    def patch(self, request, pk):
        s = StatusChangeSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        d = s.validated_data
        application, email_sent = services.change_status(services.StatusChange(
            application_id=pk, new_status=d["status"], admin=request.user,
            rejection_reason=d["rejectionReason"], specialization=d["specialization"], request=request,
        ))
        message = messages.STATUS_CHANGED.get((d["status"], email_sent), messages.MOVED)
        return Response({"success": True, "message": message.format(
                             label=application.get_status_display(), email=application.email),
                         "emailSent": email_sent, "application": _detail(application)})

    post = patch  # allow POST for clients that cannot send PATCH


class ApplicationEmailPreviewView(AdminAPIView):
    """What the admin sees before pressing Send Mail. Nothing is saved or sent."""

    def get(self, request, pk):
        s = EmailPreviewQuerySerializer(data=request.query_params)
        s.is_valid(raise_exception=True)
        return Response({"success": True, "email": services.preview_email(
            application_id=pk, new_status=s.validated_data["status"])})


class ApplicationResendEmailView(AdminAPIView):
    STATUS_CODES = {True: status.HTTP_200_OK, False: status.HTTP_502_BAD_GATEWAY}

    def post(self, request, pk):
        application, sent = services.resend_email(application_id=pk, admin=request.user, request=request)
        return Response({"success": sent, "message": messages.RESENT[sent].format(email=application.email),
                         "emailSent": sent, "application": _detail(application)}, status=self.STATUS_CODES[sent])


class ApplicationCreateCredentialsView(AdminAPIView):
    def post(self, request, pk):
        application = get_object_or_404(
            NurseApplication.objects.filter(is_manual=False).select_related("user"), pk=pk
        )
        s = NurseCredentialsSerializer(
            data=request.data,
            context={"user": application.user},
        )
        s.is_valid(raise_exception=True)
        application = services.create_nurse_credentials(
            application_id=pk,
            email=s.validated_data["email"],
            password=s.validated_data["password"],
            admin=request.user,
            request=request,
        )
        return Response({
            "success": True,
            "message": messages.CREDENTIALS_CREATED,
            "application": _detail(application),
        })


class ApplicationResumeView(AdminAPIView):
    def get(self, request, pk):
        application = get_object_or_404(NurseApplication.objects.exclude(resume=""), pk=pk)
        try:
            handle = application.resume.open("rb")
        except FileNotFoundError:
            raise NotFound("The résumé file is missing from storage.") from None
        log_action(actor=request.user, action="application.resume_viewed", target=application, request=request)
        return FileResponse(handle, as_attachment=True, filename=application.resume_name)
