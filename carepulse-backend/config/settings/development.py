from .base import *  # noqa: F401,F403

DEBUG = True
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
CELERY_TASK_ALWAYS_EAGER = True  # no Redis needed locally
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"
