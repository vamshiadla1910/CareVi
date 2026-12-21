"""API views for the Nurses app (admin only)."""
from rest_framework import status
from rest_framework.response import Response

from apps.common.views import AdminAPIView

from .selectors import nurse_accounts
from .serializers import NurseCreateSerializer, NurseSerializer
from .services import create_nurse

# was the set-password email sent? -> message
CREATED_MESSAGES = {
    True: "Nurse account created. A link to set a password was sent to {email}.",
    False: ("Nurse account created, but the email could not be sent. "
            "Ask the nurse to use 'Forgot password' on the sign-in page."),
}


class NurseListCreateView(AdminAPIView):
    """GET: every nurse account. POST: create a nurse account and email them a 'set your password' link."""

    def get(self, request):
        nurses = nurse_accounts()
        return Response({"success": True, "count": nurses.count(), "nurses": NurseSerializer(nurses, many=True).data})

    def post(self, request):
        s = NurseCreateSerializer(data=request.data)
        s.is_valid(raise_exception=True)
        user, email_sent = create_nurse(data=s.validated_data, created_by=request.user, request=request)
        message = CREATED_MESSAGES[email_sent].format(email=user.email)
        return Response({"success": True, "message": message, "emailSent": email_sent,
                         "nurse": NurseSerializer(user).data}, status=status.HTTP_201_CREATED)
