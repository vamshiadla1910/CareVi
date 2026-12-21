"""Authenticated admin/patient payment APIs and the signed Cashfree webhook."""
import json
from datetime import datetime, time

from django.http import Http404
from django.utils import timezone
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.constants import Role
from apps.common.permissions import IsAdmin, IsPatient

from .models import PaymentRequest
from .serializers import PaymentRequestCreateSerializer, PaymentRequestSerializer
from .services import (
    create_checkout_session,
    create_payment_request,
    process_cashfree_webhook,
    verify_payment_request,
    verify_webhook_signature,
)


class PaymentRequestListCreateView(APIView):
    permission_classes = (IsAuthenticated, IsAdmin | IsPatient)

    def get(self, request):
        requests = PaymentRequest.objects.select_related("booking", "booking__user")
        if request.user.role != Role.ADMIN:
            requests = requests.filter(booking__user=request.user)
        return Response({"payment_requests": PaymentRequestSerializer(requests, many=True).data})

    def post(self, request):
        if request.user.role != Role.ADMIN:
            return Response({"message": "Only administrators can send payment requests."},
                            status=status.HTTP_403_FORBIDDEN)
        serializer = PaymentRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        due_date = data.pop("due_date", None)
        due_at = timezone.make_aware(datetime.combine(due_date, time.max)) if due_date else None
        payment_request = create_payment_request(
            booking_reference=data["booking_reference"],
            admin=request.user,
            amount=data["amount"],
            description=data.get("description", ""),
            notes=data.get("notes", ""),
            due_at=due_at,
            request=request,
        )
        return Response(
            {"payment_request": PaymentRequestSerializer(payment_request).data},
            status=status.HTTP_201_CREATED,
        )


class PaymentRequestDetailView(APIView):
    permission_classes = (IsAuthenticated, IsAdmin | IsPatient)

    def _get_payment_request(self, request, payment_request_id):
        payment_requests = PaymentRequest.objects.select_related("booking", "booking__user")
        if request.user.role != Role.ADMIN:
            payment_requests = payment_requests.filter(booking__user=request.user)
        payment_request = payment_requests.filter(pk=payment_request_id).first()
        if payment_request is None:
            raise Http404
        return payment_request

    def get(self, request, payment_request_id):
        payment_request = self._get_payment_request(request, payment_request_id)
        return Response({"payment_request": PaymentRequestSerializer(payment_request).data})


class CashfreeCheckoutView(APIView):
    permission_classes = (IsAuthenticated, IsPatient)

    def post(self, request, payment_request_id):
        checkout = create_checkout_session(
            payment_request_id=payment_request_id,
            patient=request.user,
        )
        return Response(checkout)


class PaymentVerificationView(PaymentRequestDetailView):
    def post(self, request, payment_request_id):
        payment_request = self._get_payment_request(request, payment_request_id)
        payment_request = verify_payment_request(payment_request=payment_request)
        return Response({"payment_request": PaymentRequestSerializer(payment_request).data})


@method_decorator(csrf_exempt, name="dispatch")
class CashfreeWebhookView(APIView):
    authentication_classes = ()
    permission_classes = (AllowAny,)

    def post(self, request):
        raw_body = request._request.body
        signature = request.headers.get("x-webhook-signature", "")
        timestamp = request.headers.get("x-webhook-timestamp", "")
        if not verify_webhook_signature(signature=signature, timestamp=timestamp, raw_body=raw_body):
            return Response({"message": "Invalid webhook signature."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            payload = json.loads(raw_body)
        except (UnicodeDecodeError, json.JSONDecodeError):
            return Response({"message": "Invalid webhook payload."}, status=status.HTTP_400_BAD_REQUEST)
        if not isinstance(payload, dict):
            return Response({"message": "Invalid webhook payload."}, status=status.HTTP_400_BAD_REQUEST)

        process_cashfree_webhook(payload=payload, raw_body=raw_body)
        return Response({"success": True})
