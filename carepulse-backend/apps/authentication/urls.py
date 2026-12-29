from django.urls import path

from . import admin_views
from . import views

app_name = "authentication"

urlpatterns = [
    path("csrf/", views.CSRFView.as_view(), name="csrf"),
    path("register/", views.RegisterView.as_view(), name="register"),
    path("login/", views.LoginView.as_view(), name="login"),
    path("admin/login/", admin_views.AdminLoginView.as_view(), name="admin-login"),
    path("admin/logout/", admin_views.AdminLogoutView.as_view(), name="admin-logout"),
    path("admin/refresh/", admin_views.AdminRefreshView.as_view(), name="admin-refresh"),
    path("admin/me/", admin_views.AdminMeView.as_view(), name="admin-me"),
    path("admin/password/change/", admin_views.AdminChangePasswordView.as_view(), name="admin-password-change"),
    path("admin/check/", views.AdminCheckView.as_view(), name="admin-check"),
    path("forgot-password/", views.DirectForgotPasswordView.as_view(), name="forgot-password"),
    path("password/forgot/", views.ForgotPasswordView.as_view(), name="password-forgot"),
    path("password/reset/", views.ResetPasswordView.as_view(), name="password-reset"),
    path("password/change/", views.ChangePasswordView.as_view(), name="password-change"),
    path("refresh/",views.RefreshView.as_view(), name="refresh"),
    path("logout/", views.LogoutView.as_view(), name="logout"),
    path("me/", views.MeView.as_view(), name="me"),
]
