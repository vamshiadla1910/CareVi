"""Nurse portal visit and patient routes."""
from django.urls import path

from . import views

app_name = "nurse_portal"

urlpatterns = [
    path("overview/", views.NurseOverviewView.as_view(), name="overview"),
    path("assignments/", views.NurseAssignmentRequestsView.as_view(), name="assignment-requests"),
    path("assignments/<uuid:assignment_id>/decision/", views.NurseAssignmentDecisionView.as_view(),
         name="assignment-decision"),
    path("assigned-patients/", views.NurseAssignedPatientsView.as_view(), name="assigned-patients"),
    path("assigned-patients/<str:booking_id>/", views.NurseAssignedPatientDetailView.as_view(),
         name="assigned-patient-detail"),
    path("visits/", views.NurseVisitListView.as_view(), name="visits-list"),
    path("visits/<uuid:visit_id>/photos/<str:kind>/", views.NurseVisitPhotoView.as_view(), name="visit-photo"),
    path("visits/<str:booking_id>/start/", views.NurseVisitStartView.as_view(), name="visit-start"),
    path("visits/<str:booking_id>/end/", views.NurseVisitEndView.as_view(), name="visit-end"),
]
