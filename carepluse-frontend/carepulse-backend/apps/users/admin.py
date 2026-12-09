"""User admin."""

from django.contrib import admin

from .models import AdminProfile, User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("phone", "email", "role", "is_active", "is_staff")
    search_fields = ("phone", "email")
    list_filter = ("role", "is_active")


admin.site.register(AdminProfile)
