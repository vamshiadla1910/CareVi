"""URL routes for the Applications app."""
from django.urls import path

from . import views

app_name = "applications"

urlpatterns = [
    path("", views.ApplicationListCreateView.as_view(), name="list-create"),
    path("track/", views.ApplicationTrackView.as_view(), name="track"),
    path("<uuid:pk>/", views.ApplicationDetailView.as_view(), name="detail"),
    path("<uuid:pk>/status/", views.ApplicationStatusView.as_view(), name="status"),
    path("<uuid:pk>/email-preview/", views.ApplicationEmailPreviewView.as_view(), name="email-preview"),
    path("<uuid:pk>/resend-email/", views.ApplicationResendEmailView.as_view(), name="resend-email"),
    path("<uuid:pk>/create-credentials/", views.ApplicationCreateCredentialsView.as_view(),
         name="create-credentials"),
    path("<uuid:pk>/resume/", views.ApplicationResumeView.as_view(), name="resume"),
]
