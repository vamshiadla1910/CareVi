"""Django admin registrations for the Applications app.

Status changes should go through the API (so the account, history and emails stay consistent);
here the workflow fields are read-only and the history / email logs cannot be edited at all.
"""
from django.contrib import admin

from .models import ApplicationStatusHistory, EmailNotificationLog, NurseApplication


class _ReadOnlyInline(admin.TabularInline):
    extra = 0
    can_delete = False

    def has_add_permission(self, request, obj=None):
        return False

    def has_change_permission(self, request, obj=None):
        return False


class StatusHistoryInline(_ReadOnlyInline):
    model = ApplicationStatusHistory
    fields = ["changed_at", "previous_status", "new_status", "changed_by", "remarks"]
    readonly_fields = fields


class EmailLogInline(_ReadOnlyInline):
    model = EmailNotificationLog
    fields = ["sent_at", "email_type", "subject", "delivery_status", "error_message"]
    readonly_fields = fields


@admin.register(NurseApplication)
class NurseApplicationAdmin(admin.ModelAdmin):
    list_display = ["full_name", "email", "job_title", "status", "created_at"]
    list_filter = ["status"]
    search_fields = ["full_name", "email", "phone", "job_title", "location"]
    readonly_fields = ["status", "reviewed_by", "rejection_reason", "resume", "resume_name", "resume_size",
                       "created_at", "updated_at"]
    inlines = [StatusHistoryInline, EmailLogInline]


@admin.register(ApplicationStatusHistory)
class ApplicationStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ["application", "previous_status", "new_status", "changed_by", "changed_at"]
    list_filter = ["new_status"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(EmailNotificationLog)
class EmailNotificationLogAdmin(admin.ModelAdmin):
    list_display = ["email", "email_type", "delivery_status", "sent_at"]
    list_filter = ["email_type", "delivery_status"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False
