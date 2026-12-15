from django.contrib import admin

from .models import LoginAttempt


class _ReadOnlyAdmin(admin.ModelAdmin):
    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(LoginAttempt)
class LoginAttemptAdmin(_ReadOnlyAdmin):
    list_display = ["created_at", "identifier", "method", "success", "ip_address"]
    list_filter = ["success", "method"]
    search_fields = ["identifier"]
