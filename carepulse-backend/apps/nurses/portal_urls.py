"""Nurse profile route mounted at /api/v1/nurse/profile/."""
from django.urls import path

from . import views

app_name = "nurse_profile"

urlpatterns = [
    path("", views.NurseProfileView.as_view(), name="profile"),
]
