from django.urls import path

from . import views

app_name = "replacements"

urlpatterns = [
    path("", views.PatientReplacementCreateView.as_view(), name="create"),
    path("my-requests/", views.MyReplacementListView.as_view(), name="my-requests"),
    path("<uuid:pk>/", views.PatientReplacementDeleteView.as_view(), name="delete"),
]
