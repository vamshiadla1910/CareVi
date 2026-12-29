"""Admin routes for booking nurse assignment."""
from django.urls import path

from . import views

urlpatterns = [
    path("<str:booking_id>/assign-nurse/", views.AdminAssignNurseView.as_view(), name="admin-booking-assign-nurse"),
]
