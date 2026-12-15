"""API views for the Nurses app (admin only)."""
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.permissions import IsAdmin

from .selectors import nurse_accounts
from .serializers import NurseCreateSerializer, NurseSerializer
from .services import create_nurse


class NurseListCreateView(APIView):
    """GET: every nurse account. POST: create a nurse account and email them a 'set your password' link."""

    permission_classes = (IsAuthenticated, IsAdmin)

    def get(self, request):
        nurses = nurse_accounts()
        return Response({"success": True, "count": nurses.count(), "nurses": NurseSerializer(nurses, many=True).data})

    def post(self, request):
        s = NurseCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user, email_sent = create_nurse(data=s.validated_data, created_by=request.user, request=request)
        message = (f"Nurse account created. A link to set a password was sent to {user.email}."
                   if email_sent else
                   "Nurse account created, but the email could not be sent. "
                   "Ask the nurse to use 'Forgot password' on the sign-in page.")
        return Response({"success": True, "message": message, "emailSent": email_sent,
                         "nurse": NurseSerializer(user).data}, status=status.HTTP_201_CREATED)
