"""URL routes for the Nurses app."""
from django.urls import path

from . import views

app_name = "nurses"

urlpatterns = [
    path("", views.NurseListCreateView.as_view(), name="list-create"),
]
