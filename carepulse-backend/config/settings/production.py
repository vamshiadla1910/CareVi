from .base import *  # noqa: F401,F403
from django.core.exceptions import ImproperlyConfigured

from .base import env

DEBUG = False
SECRET_KEY = env("DJANGO_SECRET_KEY")

SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_CONTENT_TYPE_NOSNIFF = True

AUTH_COOKIE_SECURE = True

if not env("DATABASE_URL"):
    raise ImproperlyConfigured("DATABASE_URL must point to PostgreSQL in production.")

# Shared cache so rate limits hold across all gunicorn workers and survive restarts.
if not env("REDIS_URL"):
    raise ImproperlyConfigured("REDIS_URL must be set in production (used for the shared cache).")
CACHES = {"default": {"BACKEND": "django.core.cache.backends.redis.RedisCache", "LOCATION": env("REDIS_URL")}}

# Real email delivery for password reset links.
EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
for _name in ("EMAIL_HOST", "FRONTEND_URL"):
    if not env(_name):
        raise ImproperlyConfigured(f"{_name} must be set in production so password reset emails work.")
