import base64
import hashlib
import hmac
import json
from datetime import timedelta
from urllib.error import HTTPError
from unittest.mock import patch

import pytest
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from apps.authentication.tests.helpers import make_user, sign_in
from apps.bookings.models import Booking
from apps.catalog.models import Service
from apps.common.exceptions import ExternalServiceError
from apps.common.constants import Role
from apps.payments.models import CashfreeWebhookEvent, PaymentAttempt, PaymentRequest
from apps.payments.services import cashfree_api_request
from apps.users.models import AdminProfile

pytestmark = pytest.mark.django_db

PAYMENTS = "/api/v1/payments/"
PAYMENT_REQUESTS = f"{PAYMENTS}request/"
WEBHOOK = f"{PAYMENTS}webhook/cashfree/"


def client_for(user):
    client = APIClient()
    path = {
        True: "/api/v1/auth/admin/login/",
        False: "/api/v1/auth/login/",
    }[isinstance(user, AdminProfile)]
    assert sign_in(client, user.email, path=path).status_code == 200
    client.defaults.update({True: {"HTTP_X_CAREVI_ACCOUNT": "admin"}, False: {}}[isinstance(user, AdminProfile)])
    return client


@pytest.fixture
def patient():
    return make_user(Role.PATIENT, email="payment-patient@example.com", phone="9876500001",
                     full_name="Payment Patient")


@pytest.fixture
def other_patient():
    return make_user(Role.PATIENT, email="other-payment-patient@example.com", phone="9876500002",
                     full_name="Other Patient")


@pytest.fixture
def admin():
    return make_user(Role.ADMIN, email="payment-admin@example.com", phone="9876500010",
                     full_name="Payment Admin")


@pytest.fixture
def approved_booking(patient):
    return Booking.objects.create(
        user=patient,
        service=Service.objects.get(code="srv-3"),
        patient_name="Payment Patient",
        phone_number=patient.phone,
        purpose="Home nursing",
        preferred_time="Day shift",
        address="12 Green Residency, Hyderabad",
        care_requirements="Daily nursing support and medication assistance.",
        status=Booking.Status.APPROVED,
    )


def create_request(admin, booking, amount="1250.00"):
    return PaymentRequest.objects.create(
        booking=booking,
        **{True: {"requested_by_admin": admin}, False: {"requested_by": admin}}[isinstance(admin, AdminProfile)],
        amount=amount,
        description="Nursing service advance",
    )


def test_admin_creates_request_and_only_booking_owner_can_read(patient, other_patient, admin, approved_booking):
    response = client_for(admin).post(PAYMENT_REQUESTS, {
        "booking_reference": approved_booking.booking_reference,
        "patientId": approved_booking.booking_reference,
        "amount": "1250.00",
        "description": "Nursing service advance",
    }, format="json")
    assert response.status_code == 201, response.data
    payment_request_id = response.data["payment_request"]["id"]
    assert response.data["payment_request"]["status"] == PaymentRequest.Status.REQUESTED

    owner_client = client_for(patient)
    assert owner_client.get(PAYMENTS).data["payment_requests"][0]["id"] == payment_request_id
    assert owner_client.get(f"{PAYMENTS}{payment_request_id}/").status_code == 200
    booking = owner_client.get(f"/api/v1/bookings/{approved_booking.id}/").data["booking"]
    assert booking["payment_request"]["id"] == payment_request_id
    assert client_for(other_patient).get(f"{PAYMENTS}{payment_request_id}/").status_code == 404


def test_admin_payment_request_serializes_due_date_as_local_date(patient, admin, approved_booking):
    due_date = timezone.localdate() + timedelta(days=2)
    response = client_for(admin).post(PAYMENT_REQUESTS, {
        "booking_reference": approved_booking.booking_reference,
        "amount": "1250.00",
        "due_date": due_date.isoformat(),
    }, format="json")

    assert response.status_code == 201, response.data
    assert response.data["payment_request"]["due_date"] == due_date.isoformat()


def test_payment_request_requires_approved_booking(patient, admin):
    booking = Booking.objects.create(
        user=patient,
        service=Service.objects.get(code="srv-3"),
        patient_name="Payment Patient",
        phone_number=patient.phone,
        purpose="Home nursing",
        preferred_time="Day shift",
        address="12 Green Residency, Hyderabad",
        care_requirements="Daily nursing support and medication assistance.",
        status=Booking.Status.PENDING,
    )
    response = client_for(admin).post(PAYMENTS, {
        "booking_reference": booking.booking_reference,
        "amount": "1250.00",
    }, format="json")
    assert response.status_code == 400
    assert PaymentRequest.objects.count() == 0


def test_only_admin_can_create_payment_request(patient, approved_booking):
    response = client_for(patient).post(PAYMENTS, {
        "booking_reference": approved_booking.booking_reference,
        "amount": "1250.00",
    }, format="json")
    assert response.status_code == 403
    assert PaymentRequest.objects.count() == 0


def test_checkout_creates_cashfree_order_once(patient, admin, approved_booking):
    payment_request = create_request(admin, approved_booking)
    client = client_for(patient)
    def create_cashfree_order(method, path, payload, idempotency_key):
        return {"order_id": payload["order_id"], "payment_session_id": "session-test"}

    with patch("apps.payments.services.cashfree_api_request", side_effect=create_cashfree_order) as create_order:
        first = client.post(f"{PAYMENTS}{payment_request.id}/order/", {}, format="json")
        second = client.post(f"{PAYMENTS}{payment_request.id}/order/", {}, format="json")

    assert first.status_code == 200, first.data
    assert second.status_code == 200, second.data
    assert first.data["payment_session_id"] == "session-test"
    assert second.data["payment_session_id"] == "session-test"
    assert create_order.call_count == 1
    assert create_order.call_args.kwargs["payload"]["customer_details"]["customer_phone"] == "9876500001"
    assert payment_request.attempts.count() == 1


@override_settings(
    CASHFREE_APP_ID="your_actual_sandbox_client_id",
    CASHFREE_SECRET_KEY="your_matching_sandbox_client_secret",
)
def test_cashfree_placeholder_credentials_are_rejected_before_network_call():
    with patch("apps.payments.services.urlopen") as send_request:
        with pytest.raises(ExternalServiceError, match="not configured with real Payment Gateway credentials"):
            cashfree_api_request("POST", "/orders", payload={"order_id": "test-order"})

    send_request.assert_not_called()


@override_settings(
    CASHFREE_ENV="sandbox",
    CASHFREE_APP_ID="test-client-id",
    CASHFREE_SECRET_KEY="test-client-secret",
)
def test_cashfree_401_returns_actionable_message_without_exposing_credentials():
    unauthorized = HTTPError(
        "https://sandbox.cashfree.com/pg/orders",
        401,
        "Unauthorized",
        None,
        None,
    )

    with patch("apps.payments.services.urlopen", side_effect=unauthorized):
        with pytest.raises(ExternalServiceError) as error:
            cashfree_api_request("POST", "/orders", payload={"order_id": "test-order"})

    assert "Payment Gateway Client ID and Secret" in str(error.value)
    assert "test-client-secret" not in str(error.value)


def test_checkout_is_owner_only(patient, other_patient, admin, approved_booking):
    payment_request = create_request(admin, approved_booking)
    response = client_for(other_patient).post(f"{PAYMENTS}{payment_request.id}/order/", {}, format="json")
    assert response.status_code == 400


def test_payment_is_marked_paid_only_after_cashfree_order_verification(patient, admin, approved_booking):
    payment_request = create_request(admin, approved_booking)
    attempt = PaymentAttempt.objects.create(
        payment_request=payment_request,
        order_id="cp-verified-order",
        payment_session_id="session-test",
        status=PaymentAttempt.Status.ACTIVE,
    )
    client = client_for(patient)

    with patch("apps.payments.services.cashfree_api_request", return_value={
        "order_id": attempt.order_id,
        "order_amount": "1250.00",
        "order_currency": "INR",
        "order_status": "PAID",
    }):
        response = client.post(f"{PAYMENTS}{payment_request.id}/verify/", {}, format="json")

    assert response.status_code == 200, response.data
    payment_request.refresh_from_db()
    attempt.refresh_from_db()
    assert payment_request.status == PaymentRequest.Status.PAID
    assert attempt.status == PaymentAttempt.Status.PAID


def test_order_amount_mismatch_never_marks_payment_paid(patient, admin, approved_booking):
    payment_request = create_request(admin, approved_booking)
    attempt = PaymentAttempt.objects.create(
        payment_request=payment_request,
        order_id="cp-wrong-amount",
        payment_session_id="session-test",
        status=PaymentAttempt.Status.ACTIVE,
    )
    client = client_for(patient)

    with patch("apps.payments.services.cashfree_api_request", return_value={
        "order_id": attempt.order_id,
        "order_amount": "1.00",
        "order_currency": "INR",
        "order_status": "PAID",
    }):
        response = client.post(f"{PAYMENTS}{payment_request.id}/verify/", {}, format="json")

    assert response.status_code == 502
    payment_request.refresh_from_db()
    assert payment_request.status == PaymentRequest.Status.REQUESTED


@override_settings(CASHFREE_SECRET_KEY="test-webhook-secret")
def test_signed_success_webhook_is_idempotent(patient, admin, approved_booking):
    payment_request = create_request(admin, approved_booking)
    PaymentAttempt.objects.create(
        payment_request=payment_request,
        order_id="cp-webhook-order",
        payment_session_id="session-test",
        status=PaymentAttempt.Status.ACTIVE,
    )
    payload = {
        "type": "PAYMENT_SUCCESS_WEBHOOK",
        "data": {
            "order": {"order_id": "cp-webhook-order", "order_amount": 1250, "order_currency": "INR"},
            "payment": {
                "cf_payment_id": "cf-payment-123",
                "payment_status": "SUCCESS",
                "payment_amount": 1250,
                "payment_currency": "INR",
                "payment_group": "upi",
            },
        },
    }
    raw_body = json.dumps(payload, separators=(",", ":")).encode("utf-8")
    timestamp = "1700000000000"
    signature = base64.b64encode(
        hmac.new(b"test-webhook-secret", timestamp.encode("utf-8") + raw_body, hashlib.sha256).digest()
    ).decode("ascii")
    client = APIClient()

    first = client.post(WEBHOOK, raw_body, content_type="application/json",
                        HTTP_X_WEBHOOK_SIGNATURE=signature, HTTP_X_WEBHOOK_TIMESTAMP=timestamp)
    second = client.post(WEBHOOK, raw_body, content_type="application/json",
                         HTTP_X_WEBHOOK_SIGNATURE=signature, HTTP_X_WEBHOOK_TIMESTAMP=timestamp)

    assert first.status_code == second.status_code == 200
    payment_request.refresh_from_db()
    assert payment_request.status == PaymentRequest.Status.PAID
    assert payment_request.payment_method == "upi"
    assert CashfreeWebhookEvent.objects.count() == 1


@override_settings(CASHFREE_SECRET_KEY="test-webhook-secret")
def test_invalid_webhook_signature_is_rejected():
    response = APIClient().post(
        WEBHOOK,
        b'{"type":"PAYMENT_SUCCESS_WEBHOOK"}',
        content_type="application/json",
        HTTP_X_WEBHOOK_SIGNATURE="invalid",
        HTTP_X_WEBHOOK_TIMESTAMP="1700000000000",
    )
    assert response.status_code == 400
