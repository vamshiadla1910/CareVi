"""Per-IP rate limits. Per-number OTP limits and login lockouts live in services.py."""
from rest_framework.throttling import SimpleRateThrottle


class _IPThrottle(SimpleRateThrottle):
    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}


class OTPRequestThrottle(_IPThrottle):
    scope = "otp_request"


class OTPVerifyThrottle(_IPThrottle):
    scope = "otp_verify"


class LoginThrottle(_IPThrottle):
    scope = "login"


class RegisterThrottle(_IPThrottle):
    scope = "register"
