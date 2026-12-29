"""Admin routes for nurse selection."""
from django.urls import path

from . import views

urlpatterns = [
    path("available/", views.AvailableNursesView.as_view(), name="admin-nurses-available"),
]
