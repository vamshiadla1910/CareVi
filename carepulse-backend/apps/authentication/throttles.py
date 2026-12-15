"""Per-IP rate limits. Login lockouts live in services.py."""
from rest_framework.throttling import SimpleRateThrottle


class _IPThrottle(SimpleRateThrottle):
    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}


class LoginThrottle(_IPThrottle):
    scope = "login"


class RegisterThrottle(_IPThrottle):
    scope = "register"


class PasswordResetThrottle(_IPThrottle):
    scope = "password_reset"
