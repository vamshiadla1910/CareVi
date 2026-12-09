from django.apps import AppConfig


class VerificationConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.verification"
    label = "verification"
    verbose_name = "Verification"

    def ready(self):
        from . import signals  # noqa: F401
