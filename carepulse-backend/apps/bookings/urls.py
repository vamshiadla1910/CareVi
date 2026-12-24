"""URL routes for the Bookings app (mounted at /api/v1/bookings/ in config/api_v1_urls.py)."""
from django.urls import path

from . import views

app_name = "bookings"

urlpatterns = [
    path("", views.BookingListCreateView.as_view(), name="list-create"),
    # "my-bookings/" must come before "<uuid:pk>/" so it is not read as an id.
    path("my-bookings/", views.MyBookingsView.as_view(), name="my-bookings"),
    path("<uuid:pk>/", views.BookingDetailView.as_view(), name="detail"),
    path("<uuid:pk>/status/", views.BookingStatusView.as_view(), name="status"),
    path("<uuid:pk>/cancel/", views.BookingCancelView.as_view(), name="cancel"),  
]
