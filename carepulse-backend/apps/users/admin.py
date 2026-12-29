from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.forms import BaseUserCreationForm, UserChangeForm

from apps.common.validators import normalize_indian_mobile

from .models import AdminProfile, User


class _PhoneCleanMixin:
    def clean_phone(self):
        return normalize_indian_mobile(self.cleaned_data.get("phone"))


class UserCreateForm(_PhoneCleanMixin, BaseUserCreationForm):
    class Meta:
        model = User
        fields = ("email", "phone", "full_name", "role")


class UserEditForm(_PhoneCleanMixin, UserChangeForm):
    class Meta:
        model = User
        fields = "__all__"


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    form = UserEditForm
    add_form = UserCreateForm
    ordering = ["-date_joined"]
    list_display = ["full_name", "email", "phone", "role", "is_active", "date_joined"]
    list_filter = ["role", "is_active", "is_staff"]
    search_fields = ["full_name", "email", "phone"]
    readonly_fields = ["date_joined", "last_login"]
    fieldsets = (
        (None, {"fields": ("email", "phone", "password")}),
        ("Profile", {"fields": ("full_name", "role", "avatar")}),
        ("Status", {"fields": ("is_active", "is_staff", "is_superuser")}),
        ("Permissions", {"fields": ("groups", "user_permissions")}),
        ("Dates", {"fields": ("last_login", "date_joined")}),
    )
    add_fieldsets = (
        (None, {
            "classes": ("wide",),
            "fields": ("email", "phone", "full_name", "role", "password1", "password2"),
        }),
    )


@admin.register(AdminProfile)
class AdminProfileAdmin(admin.ModelAdmin):
    ordering = ["-date_joined"]
    list_display = ["full_name", "email", "phone", "admin_role", "is_active", "date_joined"]
    list_filter = ["admin_role", "is_active", "is_staff"]
    search_fields = ["full_name", "email", "phone"]
    readonly_fields = ["account_id", "password", "date_joined", "last_login", "updated_at"]
    fields = (
        "full_name", "email", "phone", "password", "avatar", "is_active", "is_staff", "is_superuser",
        "admin_role", "department", "designation", "date_joined", "last_login", "updated_at",
        "groups", "user_permissions",
    )
