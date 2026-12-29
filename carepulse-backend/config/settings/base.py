"""Settings shared by every environment."""
import os
from datetime import timedelta
from pathlib import Path

import dj_database_url
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(BASE_DIR / ".env")

def env(name, default=None):
    return os.environ.get(name, default)

def env_bool(name, default=False):
    return str(env(name, default)).lower() in ("1", "true", "yes", "on")

def env_int(name, default):
    return int(env(name, default))

def env_list(name, default=""):
    return [item.strip() for item in env(name, default).split(",") if item.strip()]

SECRET_KEY = env("DJANGO_SECRET_KEY", "change-me")
DEBUG = env_bool("DJANGO_DEBUG", False)
ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS")

DJANGO_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
]

THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "django_filters",
    "corsheaders",
]

LOCAL_APPS = [
    # Shared building blocks (no tables)
    "apps.common",
    # Accounts
    "apps.users",
    "apps.authentication",
    "apps.patients",
    "apps.nurses",
    # Business
    "apps.applications",
    "apps.catalog",
    "apps.bookings",
    "apps.payments",
    "apps.reviews",
    # Support
    "apps.notifications",
    "apps.audit",
]

INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

DATABASES = {
    "default": dj_database_url.parse(
        env("DATABASE_URL") or f"sqlite:///{BASE_DIR / 'db.sqlite3'}", conn_max_age=60
    )
}

AUTH_USER_MODEL = "users.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 8}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "static"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"
# Résumés and other private uploads. Never served by the /media/ route; only via permission-checked views.
PRIVATE_MEDIA_ROOT = Path(env("PRIVATE_MEDIA_ROOT", str(BASE_DIR / "private_media")))

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["apps.authentication.admin_backends.SplitAccountCookieJWTAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
    "DEFAULT_FILTER_BACKENDS": ["django_filters.rest_framework.DjangoFilterBackend"],
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
    "EXCEPTION_HANDLER": "apps.common.exceptions.api_exception_handler",
    "DEFAULT_THROTTLE_RATES": {
        # Per IP. Generous enough for a shared hospital or office network; accounts have their own lockout.
        "login": env("THROTTLE_LOGIN", "100/hour"),
        "register": env("THROTTLE_REGISTER", "20/hour"),
        "password_reset": env("THROTTLE_PASSWORD_RESET", "10/hour"),
        "review": env("THROTTLE_REVIEW", "10/hour"),  # reviews per patient account
        "job_application": env("THROTTLE_JOB_APPLICATION", "10/hour"),  # public nurse job applications
        "application_track": env("THROTTLE_APPLICATION_TRACK", "20/hour"),  # public "Track Application" lookups
    },
    # Number of trusted proxies (nginx = 1) in front of the app. 0 = use the direct connection address,
    # so a client cannot fake its IP with an X-Forwarded-For header.
    "NUM_PROXIES": env_int("NUM_PROXIES", 0),
}
NUM_PROXIES = REST_FRAMEWORK["NUM_PROXIES"]

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=env_int("JWT_ACCESS_MINUTES", 15)),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=env_int("JWT_REFRESH_DAYS", 7)),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "UPDATE_LAST_LOGIN": False,
    # Each token carries a fingerprint of the password hash, so changing the password ends access tokens
    # at once instead of after their 15 minutes.
    "CHECK_REVOKE_TOKEN": True,
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
}
AUTH_COOKIE_ACCESS = "cp_access"
AUTH_COOKIE_REFRESH = "cp_refresh"
AUTH_COOKIE_REFRESH_PATH = "/api/v1/auth/"
ADMIN_AUTH_COOKIE_ACCESS = "cp_admin_access"
ADMIN_AUTH_COOKIE_REFRESH = "cp_admin_refresh"
ADMIN_AUTH_COOKIE_REFRESH_PATH = "/api/v1/auth/admin/"
AUTH_COOKIE_SECURE = env_bool("AUTH_COOKIE_SECURE", False)
AUTH_COOKIE_SAMESITE = "Lax"

CSRF_TRUSTED_ORIGINS = env_list("CSRF_TRUSTED_ORIGINS", "http://localhost:3000")
CORS_ALLOWED_ORIGINS = env_list("CORS_ALLOWED_ORIGINS", "http://localhost:3000")
CORS_ALLOW_CREDENTIALS = True

# Lockout: 5 failures from one IP address lock that account for that address only, so a stranger
# cannot lock a real user out; 20 failures from any addresses lock the account everywhere.
LOGIN_MAX_FAILURES = env_int("LOGIN_MAX_FAILURES", 5)
LOGIN_MAX_FAILURES_PER_ACCOUNT = env_int("LOGIN_MAX_FAILURES_PER_ACCOUNT", 20)
LOGIN_LOCKOUT_MINUTES = env_int("LOGIN_LOCKOUT_MINUTES", 15)

# ---- Email: password reset and "set your password" links --------------------------------
EMAIL_BACKEND = env("EMAIL_BACKEND", "django.core.mail.backends.smtp.EmailBackend")
EMAIL_HOST = env("EMAIL_HOST", "localhost")
EMAIL_PORT = env_int("EMAIL_PORT", 587)
EMAIL_HOST_USER = env("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", "")
EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", True)
EMAIL_TIMEOUT = 10
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", "CarePulse <no-reply@carepulse.in>")
# The website address used in emailed links (e.g. https://carepulse.in)
FRONTEND_URL = env("FRONTEND_URL", "http://localhost:3000").rstrip("/")
# "Set your first password" links for new accounts (and the upper limit for every password link): 3 days.
PASSWORD_RESET_TIMEOUT = env_int("PASSWORD_RESET_TIMEOUT_SECONDS", 60 * 60 * 24 * 3)
# "Forgot password" links: work once and expire after 1 hour.
PASSWORD_RESET_LINK_TIMEOUT = env_int("PASSWORD_RESET_LINK_TIMEOUT_SECONDS", 60 * 60)

# Cashfree Payment Gateway. Keep credentials in the backend environment only.
CASHFREE_APP_ID = env("CASHFREE_APP_ID", "").strip()
CASHFREE_SECRET_KEY = env("CASHFREE_SECRET_KEY", "").strip()
CASHFREE_ENV = env("CASHFREE_ENV", "sandbox").strip().lower()
CASHFREE_API_VERSION = env("CASHFREE_API_VERSION", "2025-01-01").strip()
CASHFREE_RETURN_URL = env("CASHFREE_RETURN_URL", "").strip()

CELERY_BROKER_URL = env("REDIS_URL", "redis://localhost:6379/0")
CELERY_RESULT_BACKEND = CELERY_BROKER_URL
CELERY_TIMEZONE = TIME_ZONE
CELERY_TASK_ALWAYS_EAGER = env_bool("CELERY_TASK_ALWAYS_EAGER", False)
CELERY_BEAT_SCHEDULE = {}

LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "handlers": {"console": {"class": "logging.StreamHandler"}},
    "root": {"handlers": ["console"], "level": env("LOG_LEVEL", "INFO")},
    "loggers": {"carepulse": {"handlers": ["console"], "level": "INFO", "propagate": False}},
}