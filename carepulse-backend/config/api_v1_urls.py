"""Version 1 API routes. Each module mounts its own urls here."""
from django.urls import include, path

urlpatterns = [
    path("auth/", include("apps.authentication.urls")),
    path("nurses/", include("apps.nurses.urls")),
    path("nurse/profile/", include("apps.nurses.portal_urls", namespace="nurse_profile")),
    path("nurse/", include("apps.bookings.nurse_urls", namespace="nurse_portal")),
    path("applications/", include("apps.applications.urls")),
    path("catalog/", include("apps.catalog.urls")),
    path("bookings/", include("apps.bookings.urls")),
    path("replacements/", include("apps.replacements.urls")),
    path("payments/", include("apps.payments.urls")),
    path("reviews/", include("apps.reviews.urls")),
    path("admin/nurses/", include("apps.nurses.admin_urls")),
    path("admin/bookings/", include("apps.bookings.admin_urls")),
    path("admin/replacements/", include("apps.replacements.admin_urls")),
]
