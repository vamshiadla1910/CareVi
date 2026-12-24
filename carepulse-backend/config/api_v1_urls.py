"""Version 1 API routes. Each module mounts its own urls here."""
from django.urls import include, path

urlpatterns = [
    path("auth/", include("apps.authentication.urls")),
    path("nurses/", include("apps.nurses.urls")),
    path("applications/", include("apps.applications.urls")),
    path("catalog/", include("apps.catalog.urls")),
    path("bookings/", include("apps.bookings.urls")),
    path("payments/", include("apps.payments.urls")),
    path("reviews/", include("apps.reviews.urls")),
]
