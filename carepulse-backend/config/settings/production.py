from .base import *  # noqa: F401,F403
from django.core.exceptions import ImproperlyConfigured

from .base import OTP_PROVIDER, env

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

if OTP_PROVIDER == "demo":
    raise ImproperlyConfigured("OTP_PROVIDER=demo prints OTPs to the log and is not allowed in production.")
if not env("DATABASE_URL"):
    raise ImproperlyConfigured("DATABASE_URL must point to PostgreSQL in production.")
