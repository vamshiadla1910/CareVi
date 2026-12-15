"""URL routes for the Catalog app."""
from django.urls import path

from . import views

app_name = "catalog"

urlpatterns = [
    path("services/", views.ActiveServiceListView.as_view(), name="services"),
]
