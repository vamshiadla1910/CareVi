from .base import *  # noqa: F401,F403
from .base import env

DEBUG = True
ALLOWED_HOSTS = ["localhost", "127.0.0.1"]
CELERY_TASK_ALWAYS_EAGER = True  # no Redis needed locally
# Emails are printed in this terminal unless .env sets EMAIL_BACKEND to the SMTP backend (real sending).
EMAIL_BACKEND = env("EMAIL_BACKEND", "django.core.mail.backends.console.EmailBackend")
