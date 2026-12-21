"""URL routes for the Payments app."""
from django.urls import path

from . import views

app_name = "payments"

urlpatterns = [
    path("", views.PaymentRequestListCreateView.as_view(), name="list-create"),
    path("request/", views.PaymentRequestListCreateView.as_view(), name="request-create"),
    path("webhook/cashfree/", views.CashfreeWebhookView.as_view(), name="cashfree-webhook"),
    path("<uuid:payment_request_id>/", views.PaymentRequestDetailView.as_view(), name="detail"),
    path("<uuid:payment_request_id>/order/", views.CashfreeCheckoutView.as_view(), name="create-order"),
    path("<uuid:payment_request_id>/checkout/", views.CashfreeCheckoutView.as_view(), name="checkout"),
    path("<uuid:payment_request_id>/verify/", views.PaymentVerificationView.as_view(), name="verify"),
]
