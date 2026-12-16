"""URL routes for the Reviews app (mounted at /api/v1/reviews/)."""
from django.urls import path

from . import views

app_name = "reviews"

urlpatterns = [
    path("", views.ReviewListCreateView.as_view(), name="list-create"),
    path("stats/", views.ReviewStatsView.as_view(), name="stats"),
    path("public/", views.PublicReviewListView.as_view(), name="public"),
    path("<uuid:pk>/", views.ReviewStatusView.as_view(), name="status"),
]
