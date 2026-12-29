from django.urls import path

from . import views

app_name = "admin_replacements"

urlpatterns = [
    path("", views.AdminReplacementListView.as_view(), name="list"),
    path("<uuid:pk>/approve/", views.AdminReplacementApproveView.as_view(), name="approve"),
    path("<uuid:pk>/reject/", views.AdminReplacementRejectView.as_view(), name="reject"),
]
