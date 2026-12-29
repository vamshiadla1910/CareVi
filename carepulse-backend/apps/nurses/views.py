"""API views for the Nurses app (admin only)."""
from rest_framework import status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.permissions import IsNurse
from apps.common.views import AdminAPIView
from apps.nurses.models import account_email

from .selectors import available_nurses, nurse_accounts
from .serializers import NurseCreateSerializer, NursePortalProfileUpdateSerializer, NurseSerializer
from .services import create_nurse, update_nurse_profile

# was the set-password email sent? -> message
CREATED_MESSAGES = {
    True: "Nurse account created. A link to set a password was sent to {email}.",
    False: ("Nurse account created, but the email could not be sent. "
            "Ask the nurse to use 'Forgot password' on the sign-in page."),
}


class NurseListCreateView(AdminAPIView):
    """GET: every nurse account. POST: create a nurse with admin credentials or email a setup link."""

    def get(self, request):
        nurses = nurse_accounts()
        return Response({"success": True, "count": nurses.count(), "nurses": NurseSerializer(nurses, many=True).data})

    def post(self, request):
        s = NurseCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user, email_sent = create_nurse(data=s.validated_data, created_by=request.user, request=request)
        credentials_created = email_sent is None
        message = ("Nurse account and login credentials created. Share them directly with the nurse."
                   if credentials_created else CREATED_MESSAGES[email_sent].format(email=account_email(user)))
        return Response({"success": True, "message": message, "emailSent": email_sent,
                         "credentialsCreated": credentials_created,
                         "nurse": NurseSerializer(user).data}, status=status.HTTP_201_CREATED)


class AvailableNursesView(AdminAPIView):
    """GET /api/v1/admin/nurses/available/ — active, verified nurses ready for assignment."""

    def get(self, request):
        nurses = available_nurses()
        return Response({"success": True, "count": nurses.count(), "nurses": NurseSerializer(nurses, many=True).data})


class NurseProfileView(APIView):
    permission_classes = (IsAuthenticated, IsNurse)
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    def get(self, request):
        nurse = nurse_accounts().filter(pk=request.user.pk).first() or request.user
        return Response({"success": True, "profile": NurseSerializer(nurse).data})

    def patch(self, request):
        serializer = NursePortalProfileUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        nurse = update_nurse_profile(user=request.user, data=serializer.validated_data, request=request)
        return Response({
            "success": True,
            "message": "Nurse profile updated successfully.",
            "profile": NurseSerializer(nurse).data,
        })
