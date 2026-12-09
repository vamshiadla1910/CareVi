"""Version 1 API routes. Each app mounts its own urls module here."""
from django.urls import include, path

urlpatterns = [
    path("users/", include("apps.users.urls")),
    path("authentication/", include("apps.authentication.urls")),
    path("patients/", include("apps.patients.urls")),
    path("nurses/", include("apps.nurses.urls")),
    path("verification/", include("apps.verification.urls")),
    path("catalog/", include("apps.catalog.urls")),
    path("service-requests/", include("apps.service_requests.urls")),
    path("applications/", include("apps.applications.urls")),
    path("bookings/", include("apps.bookings.urls")),
    path("payments/", include("apps.payments.urls")),
    path("notifications/", include("apps.notifications.urls")),
    path("documents/", include("apps.documents.urls")),
    path("consent/", include("apps.consent.urls")),
    path("audit/", include("apps.audit.urls")),
    path("support/", include("apps.support.urls")),
    path("reviews/", include("apps.reviews.urls")),
    path("replacements/", include("apps.replacements.urls")),
    path("reports/", include("apps.reports.urls")),
    path("content/", include("apps.content.urls")),
]
