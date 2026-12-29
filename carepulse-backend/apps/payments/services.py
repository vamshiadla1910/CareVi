"""Cashfree orders, payment request lifecycle, and signed webhook processing."""
import base64
import hashlib
import hmac
import json
import logging
import re
import uuid
from decimal import Decimal, InvalidOperation
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from apps.audit.services import log_action
from apps.bookings.models import Booking
from apps.common.exceptions import ExternalServiceError, ServiceError
from apps.users.models import AdminProfile, User

from .models import CashfreeWebhookEvent, PaymentAttempt, PaymentRequest

logger = logging.getLogger("carepulse")


def _payment_actor_fields(admin):
    return {
        AdminProfile: {"requested_by": None, "requested_by_admin": admin},
        User: {"requested_by": admin, "requested_by_admin": None},
    }.get(type(admin), {"requested_by": None, "requested_by_admin": None})


def _cashfree_base_url():
    if settings.CASHFREE_ENV == "sandbox":
        return "https://sandbox.cashfree.com/pg"
    if settings.CASHFREE_ENV == "production":
        return "https://api.cashfree.com/pg"
    raise ServiceError("CASHFREE_ENV must be either 'sandbox' or 'production'.")


def _cashfree_headers(idempotency_key=None):
    credential_values = (settings.CASHFREE_APP_ID, settings.CASHFREE_SECRET_KEY)
    placeholder_prefixes = ("your_", "paste_", "replace_", "placeholder", "example_", "<")
    if any(
        not value or value.lower().startswith(placeholder_prefixes)
        for value in credential_values
    ):
        raise ExternalServiceError(
            "Cashfree is not configured with real Payment Gateway credentials. "
            "Set CASHFREE_APP_ID and CASHFREE_SECRET_KEY in the backend environment."
        )
    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "x-api-version": settings.CASHFREE_API_VERSION,
        "x-client-id": settings.CASHFREE_APP_ID,
        "x-client-secret": settings.CASHFREE_SECRET_KEY,
    }
    if idempotency_key:
        headers["x-idempotency-key"] = str(idempotency_key)
    return headers


def cashfree_api_request(method, path, payload=None, idempotency_key=None):
    """Call Cashfree from the server; credential and gateway response values are never logged."""
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    request = Request(
        f"{_cashfree_base_url()}{path}",
        data=data,
        headers=_cashfree_headers(idempotency_key),
        method=method,
    )
    try:
        with urlopen(request, timeout=15) as response:
            return json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        response_headers = getattr(exc, "headers", None)
        request_id = response_headers.get("x-request-id") if response_headers else None
        logger.warning(
            "Cashfree API returned HTTP %s (request_id=%s).",
            exc.code,
            request_id or "unavailable",
        )
        if exc.code == 401:
            raise ExternalServiceError(
                "Cashfree rejected the payment gateway credentials. The care team must check "
                "that the Payment Gateway Client ID and Secret match the configured environment."
            ) from None
        if exc.code == 403:
            raise ExternalServiceError(
                "Cashfree blocked this payment request. Please contact the care team."
            ) from None
        if exc.code in (400, 422):
            raise ExternalServiceError(
                "Cashfree rejected the payment details. Please contact the care team to review the request."
            ) from None
        if exc.code == 429:
            raise ExternalServiceError(
                "Cashfree is receiving too many requests. Please wait a moment and try again."
            ) from None
        raise ExternalServiceError("Cashfree could not complete the payment request. Please try again.") from None
    except (URLError, TimeoutError, OSError):
        logger.warning("Cashfree API could not be reached.")
        raise ExternalServiceError("Cashfree is temporarily unavailable. Please try again.") from None
    except (UnicodeDecodeError, json.JSONDecodeError):
        logger.error("Cashfree returned an invalid response.")
        raise ExternalServiceError("Cashfree returned an invalid response. Please try again.") from None


def create_payment_request(*, booking_reference, admin, amount, description="", notes="", due_at=None, request=None):
    """Create or safely update an admin payment request for an approved booking."""
    with transaction.atomic():
        booking = Booking.objects.select_for_update().filter(booking_reference=booking_reference).first()
        if booking is None:
            raise ServiceError("Patient booking was not found.")
        if booking.status != Booking.Status.APPROVED:
            raise ServiceError("Approve the patient booking before sending a payment request.")

        payment_request = PaymentRequest.objects.select_for_update().filter(booking=booking).first()
        if payment_request:
            if payment_request.status == PaymentRequest.Status.PAID:
                raise ServiceError("This booking already has a verified payment.")
            if payment_request.attempts.exists():
                same_details = (
                    payment_request.amount == amount
                    and payment_request.description == description
                    and payment_request.notes == notes
                    and payment_request.due_at == due_at
                )
                if same_details:
                    return payment_request
                raise ServiceError("Payment details cannot be changed after checkout has started.")
            payment_request.amount = amount
            payment_request.description = description
            payment_request.notes = notes
            payment_request.due_at = due_at
            payment_request.status = PaymentRequest.Status.REQUESTED
            for name, value in _payment_actor_fields(admin).items():
                setattr(payment_request, name, value)
            payment_request.save()
        else:
            payment_request = PaymentRequest.objects.create(
                booking=booking,
                **_payment_actor_fields(admin),
                amount=amount,
                description=description,
                notes=notes,
                due_at=due_at,
            )

    log_action(
        actor=admin,
        action="payment.requested",
        target=payment_request,
        request=request,
        metadata={
            "booking_reference": booking.booking_reference,
            "amount": str(payment_request.amount),
            "currency": payment_request.currency,
        },
    )
    return payment_request


def _return_url(payment_request, order_id):
    base = settings.CASHFREE_RETURN_URL or f"{settings.FRONTEND_URL}/profile/booking-history"
    separator = "&" if "?" in base else "?"
    query = urlencode({
        "cashfree": "return",
        "paymentRequestId": str(payment_request.id),
        "order_id": order_id,
    })
    return f"{base}{separator}{query}"


def create_checkout_session(*, payment_request_id, patient):
    """Create/reuse a Cashfree order after checking ownership and payable state."""
    expired = False
    with transaction.atomic():
        payment_request = (
            PaymentRequest.objects.select_for_update()
            .select_related("booking", "booking__user")
            .filter(pk=payment_request_id, booking__user=patient)
            .first()
        )
        if payment_request is None:
            raise ServiceError("Payment request was not found.")
        if payment_request.status == PaymentRequest.Status.PAID:
            raise ServiceError("This payment request has already been paid.")
        if payment_request.status in (PaymentRequest.Status.EXPIRED, PaymentRequest.Status.REFUND_PENDING,
                                      PaymentRequest.Status.REFUNDED):
            raise ServiceError("This payment request is no longer payable.")
        if payment_request.booking.status != Booking.Status.APPROVED:
            raise ServiceError("The patient booking is not approved for payment.")
        if payment_request.due_at and payment_request.due_at < timezone.now():
            payment_request.status = PaymentRequest.Status.EXPIRED
            payment_request.save(update_fields=("status", "updated_at"))
            expired = True
        else:
            attempt = payment_request.attempts.filter(
                status__in=(PaymentAttempt.Status.ACTIVE, PaymentAttempt.Status.CREATING)
            ).first()
            if attempt and attempt.payment_session_id:
                return {
                    "payment_request_id": str(payment_request.id),
                    "order_id": attempt.order_id,
                    "payment_session_id": attempt.payment_session_id,
                    "environment": settings.CASHFREE_ENV,
                }

            if attempt is None:
                attempt_id = uuid.uuid4()
                order_id = f"cp_{payment_request.id.hex[:20]}_{attempt_id.hex[:10]}"
                attempt = PaymentAttempt.objects.create(
                    id=attempt_id,
                    payment_request=payment_request,
                    order_id=order_id,
                    status=PaymentAttempt.Status.CREATING,
                )

            booking = payment_request.booking
            customer_phone = re.sub(r"\D", "", booking.phone_number)
            if customer_phone.startswith("91") and len(customer_phone) == 12:
                customer_phone = customer_phone[2:]
            order_payload = {
                "order_id": attempt.order_id,
                "order_amount": float(payment_request.amount),
                "order_currency": payment_request.currency,
                "customer_details": {
                    "customer_id": str(booking.user_id),
                    "customer_name": booking.patient_name[:100],
                    "customer_email": booking.user.email,
                    "customer_phone": customer_phone,
                },
                "order_meta": {"return_url": _return_url(payment_request, attempt.order_id)},
            }
            if payment_request.description:
                order_payload["order_note"] = payment_request.description[:200]

            response = cashfree_api_request(
                "POST",
                "/orders",
                payload=order_payload,
                idempotency_key=attempt.id,
            )
            if response.get("order_id") != attempt.order_id or not response.get("payment_session_id"):
                logger.error("Cashfree create-order response did not contain the expected order/session.")
                raise ExternalServiceError("Cashfree did not return a valid checkout session.")
            attempt.payment_session_id = response["payment_session_id"]
            attempt.status = PaymentAttempt.Status.ACTIVE
            attempt.save(update_fields=("payment_session_id", "status", "updated_at"))
            payment_request.status = PaymentRequest.Status.PENDING
            payment_request.save(update_fields=("status", "updated_at"))

    if expired:
        raise ServiceError("This payment request has expired. Contact the care team for a new request.")
    return {
        "payment_request_id": str(payment_request.id),
        "order_id": attempt.order_id,
        "payment_session_id": attempt.payment_session_id,
        "environment": settings.CASHFREE_ENV,
    }


def _validate_cashfree_order(payment_request, attempt, order_data):
    if order_data.get("order_id") != attempt.order_id:
        raise ExternalServiceError("Cashfree order verification failed.")
    try:
        returned_amount = Decimal(str(order_data.get("order_amount")))
    except (InvalidOperation, TypeError):
        raise ExternalServiceError("Cashfree order verification failed.") from None
    if returned_amount != payment_request.amount or order_data.get("order_currency") != payment_request.currency:
        logger.error("Cashfree order amount or currency did not match payment request %s.", payment_request.id)
        raise ExternalServiceError("Cashfree order details do not match this payment request.")


def _mark_paid(payment_request, attempt, cf_payment_id="", payment_method=""):
    if payment_request.status == PaymentRequest.Status.PAID:
        if attempt.status != PaymentAttempt.Status.PAID:
            return
        changed_attempt_fields = []
        if cf_payment_id and not attempt.cf_payment_id:
            attempt.cf_payment_id = str(cf_payment_id)[:64]
            changed_attempt_fields.append("cf_payment_id")
        if payment_method and not attempt.payment_method:
            attempt.payment_method = str(payment_method)[:64]
            changed_attempt_fields.append("payment_method")
        if changed_attempt_fields:
            attempt.save(update_fields=(*changed_attempt_fields, "updated_at"))
        if not payment_request.payment_method and attempt.payment_method:
            payment_request.payment_method = attempt.payment_method
            payment_request.save(update_fields=("payment_method", "updated_at"))
        return
    now = timezone.now()
    attempt.status = PaymentAttempt.Status.PAID
    attempt.cf_payment_id = str(cf_payment_id)[:64] or None
    attempt.payment_method = str(payment_method)[:64]
    attempt.paid_at = now
    attempt.save(update_fields=("status", "cf_payment_id", "payment_method", "paid_at", "updated_at"))
    payment_request.status = PaymentRequest.Status.PAID
    payment_request.payment_method = attempt.payment_method
    payment_request.paid_at = now
    payment_request.save(update_fields=("status", "payment_method", "paid_at", "updated_at"))
    log_action(
        action="payment.verified",
        actor=None,
        target=payment_request,
        metadata={
            "booking_reference": payment_request.booking.booking_reference,
            "order_id": attempt.order_id,
            "cf_payment_id": attempt.cf_payment_id or "",
        },
    )


def verify_payment_request(*, payment_request):
    """Query Cashfree directly; a browser redirect never changes payment status."""
    attempt = payment_request.attempts.filter(status__in=(
        PaymentAttempt.Status.ACTIVE, PaymentAttempt.Status.CREATING,
        PaymentAttempt.Status.FAILED, PaymentAttempt.Status.TERMINATED,
    )).first()
    if attempt is None:
        return payment_request

    order_data = cashfree_api_request("GET", f"/orders/{quote(attempt.order_id, safe='')}")
    _validate_cashfree_order(payment_request, attempt, order_data)
    order_status = order_data.get("order_status")

    with transaction.atomic():
        payment_request = PaymentRequest.objects.select_for_update().get(pk=payment_request.pk)
        attempt = PaymentAttempt.objects.select_for_update().get(pk=attempt.pk)
        if order_status == "PAID":
            _mark_paid(payment_request, attempt)
        elif payment_request.status != PaymentRequest.Status.PAID and order_status == "ACTIVE":
            attempt.status = PaymentAttempt.Status.ACTIVE
            attempt.save(update_fields=("status", "updated_at"))
            payment_request.status = PaymentRequest.Status.PENDING
            payment_request.save(update_fields=("status", "updated_at"))
        elif order_status == "EXPIRED":
            attempt.status = PaymentAttempt.Status.EXPIRED
            attempt.save(update_fields=("status", "updated_at"))
            payment_request.status = PaymentRequest.Status.EXPIRED
            payment_request.save(update_fields=("status", "updated_at"))
        elif order_status in ("TERMINATED", "TERMINATION_REQUESTED"):
            attempt.status = PaymentAttempt.Status.TERMINATED
            attempt.save(update_fields=("status", "updated_at"))
            payment_request.status = PaymentRequest.Status.FAILED
            payment_request.save(update_fields=("status", "updated_at"))
    return payment_request


def verify_webhook_signature(*, signature, timestamp, raw_body):
    if not signature or not timestamp or not settings.CASHFREE_SECRET_KEY:
        return False
    signed_payload = timestamp.encode("utf-8") + raw_body
    expected = base64.b64encode(
        hmac.new(settings.CASHFREE_SECRET_KEY.encode("utf-8"), signed_payload, hashlib.sha256).digest()
    ).decode("ascii")
    return hmac.compare_digest(expected, signature)


def process_cashfree_webhook(*, payload, raw_body):
    """Apply a verified success event once after matching order, amount, and currency."""
    data = payload.get("data") or {}
    order = data.get("order") or {}
    payment = data.get("payment") or {}
    order_id = str(order.get("order_id") or "")
    event_type = str(payload.get("type") or "")[:100]
    event_hash = hashlib.sha256(raw_body).hexdigest()

    with transaction.atomic():
        event, created = CashfreeWebhookEvent.objects.get_or_create(
            event_hash=event_hash,
            defaults={"event_type": event_type, "order_id": order_id},
        )
        if not created:
            return False

        if event_type != "PAYMENT_SUCCESS_WEBHOOK" or payment.get("payment_status") != "SUCCESS":
            event.processing_result = "ignored"
            event.save(update_fields=("processing_result", "updated_at"))
            return False

        attempt = (
            PaymentAttempt.objects.select_for_update()
            .select_related("payment_request", "payment_request__booking")
            .filter(order_id=order_id)
            .first()
        )
        if attempt is None:
            event.processing_result = "unknown_order"
            event.save(update_fields=("processing_result", "updated_at"))
            logger.warning("Cashfree success webhook referenced an unknown order.")
            return False

        payment_request = PaymentRequest.objects.select_for_update().get(pk=attempt.payment_request_id)
        try:
            event_amount = Decimal(str(order.get("order_amount")))
            paid_amount = Decimal(str(payment.get("payment_amount", order.get("order_amount"))))
        except (InvalidOperation, TypeError):
            event_amount = Decimal("0")
            paid_amount = Decimal("0")
        currency = order.get("order_currency")
        payment_currency = payment.get("payment_currency", currency)
        if (event_amount != payment_request.amount or paid_amount != payment_request.amount
                or currency != payment_request.currency or payment_currency != payment_request.currency):
            event.processing_result = "amount_mismatch"
            event.save(update_fields=("processing_result", "updated_at"))
            logger.error("Cashfree webhook amount or currency mismatch for payment request %s.", payment_request.id)
            return False

        _mark_paid(
            payment_request,
            attempt,
            cf_payment_id=payment.get("cf_payment_id", ""),
            payment_method=payment.get("payment_group", ""),
        )
        event.processing_result = "processed"
        event.save(update_fields=("processing_result", "updated_at"))
        return True
