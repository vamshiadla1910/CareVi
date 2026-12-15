"""Django admin registrations for the Catalog app."""
from django.contrib import admin

from .models import Service


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ("name", "code", "category", "is_active", "display_order")
    list_filter = ("is_active", "category")
    list_editable = ("is_active", "display_order")
    search_fields = ("name", "code", "category")
    readonly_fields = ("created_at", "updated_at")
