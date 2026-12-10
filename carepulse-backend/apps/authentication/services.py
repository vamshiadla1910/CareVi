"""OTP logic, registration, password/OTP login, token cookies."""
import hashlib
import hmac
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.hashers import make_password
from django.contrib.auth.models import update_last_login
from django.core import signing
from django.db import IntegrityError, transaction
from django.db.models import F
from django.utils import timezone
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from apps.audit.services import log_action
from apps.common.constants import OTPPurpose, Role
from apps.common.exceptions import ExternalServiceError, ServiceError, TooManyRequests
from apps.common.utils import client_ip
from apps.common.validators import format_indian_mobile, normalize_indian_mobile
from apps.notifications.channels.sms import SMSDeliveryError, send_otp_sms
from apps.patients.services import create_patient_profile
from apps.users.models import User
from apps.users.selectors import email_is_registered, phone_is_registered, user_by_identifier

from .models import LoginAttempt, OTPCode

_VERIFY_SALT = "carepulse.phone-verified"


# ---------------------------------------------------------------- OTP

def _hash_code(phone, purpose, code):
    msg = f"{phone}:{purpose}:{code}".encode()
    return hmac.new(settings.SECRET_KEY.encode(), msg, hashlib.sha256).hexdigest()


def _generate_code():
    n = settings.OTP_LENGTH
    return str(secrets.randbelow(10 ** n)).zfill(n)


def request_otp(*, phone, purpose, request=None):
    """Create a fresh OTP for this number and send it. `phone` is already E.164."""
    user = None
    if purpose == OTPPurpose.REGISTER:
        if phone_is_registered(phone):
            raise ServiceError("This mobile number is already registered. Please sign in instead.")
    elif purpose == OTPPurpose.LOGIN:
        user = User.objects.filter(phone=phone, is_active=True).first()
        if user is None:
            raise ServiceError("No account is registered with this mobile number. Please register first.")

    now = timezone.now()
    recent = OTPCode.objects.filter(phone=phone, purpose=purpose)
    last = recent.order_by("-created_at").first()
    if last:
        wait = settings.OTP_RESEND_SECONDS - int((now - last.created_at).total_seconds())
        if wait > 0:
            raise TooManyRequests(f"Please wait {wait} seconds before requesting a new OTP.")
    if recent.filter(created_at__gte=now - timedelta(hours=1)).count() >= settings.OTP_MAX_PER_HOUR:
        raise TooManyRequests("Too many OTP requests for this number. Please try again in an hour.")

    # Only the newest code is valid
    recent.filter(consumed_at__isnull=True, expires_at__gt=now).update(expires_at=now)

    code = _generate_code()
    otp = OTPCode.objects.create(
        phone=phone,
        purpose=purpose,
        user=user,
        code_hash=_hash_code(phone, purpose, code),
        expires_at=now + timedelta(seconds=settings.OTP_TTL_SECONDS),
        ip_address=client_ip(request) if request else None,
    )
    try:
        send_otp_sms(phone, code, purpose)
    except SMSDeliveryError as exc:
        otp.delete()
        raise ExternalServiceError("We could not send the OTP right now. Please try again in a minute.") from exc

    return {
        "message": f"OTP sent to {format_indian_mobile(phone)}.",
        "expiresIn": settings.OTP_TTL_SECONDS,
        "resendIn": settings.OTP_RESEND_SECONDS,
        "demo": settings.OTP_PROVIDER == "demo",
    }


def verify_otp(*, phone, purpose, code):
    """Check the code; on success the OTP is consumed and returned."""
    now = timezone.now()
    otp = (OTPCode.objects.filter(phone=phone, purpose=purpose, consumed_at__isnull=True)
           .order_by("-created_at").first())
    if otp is None or otp.expires_at <= now:
        raise ServiceError("This OTP has expired or was not requested. Please request a new OTP.")
    if otp.attempts >= settings.OTP_MAX_ATTEMPTS:
        raise TooManyRequests("Too many wrong attempts. Please request a new OTP.")

    if not hmac.compare_digest(otp.code_hash, _hash_code(phone, purpose, code)):
        OTPCode.objects.filter(pk=otp.pk).update(attempts=F("attempts") + 1)
        left = settings.OTP_MAX_ATTEMPTS - otp.attempts - 1
        if left <= 0:
            raise TooManyRequests("Too many wrong attempts. Please request a new OTP.")
        raise ServiceError(f"Incorrect OTP. {left} attempt{'s' if left != 1 else ''} left.")

    # Atomic "consume once": a second, simultaneous verify of the same code fails.
    if not OTPCode.objects.filter(pk=otp.pk, consumed_at__isnull=True).update(consumed_at=now):
        raise ServiceError("This OTP has already been used. Please request a new OTP.")
    return otp


def make_phone_verification_token(phone):
    return signing.dumps({"phone": phone}, salt=_VERIFY_SALT)


def check_phone_verification_token(token, phone):
    try:
        data = signing.loads(token, salt=_VERIFY_SALT, max_age=settings.PHONE_VERIFICATION_TTL_SECONDS)
    except signing.BadSignature:
        raise ServiceError("Mobile verification has expired. Please verify your number again.") from None
    if data.get("phone") != phone:
        raise ServiceError("The verified mobile number does not match. Please verify this number.")


# ---------------------------------------------------------------- registration

def register_patient(*, data, request=None):
    phone = data["phone"]
    email = data["email"]
    check_phone_verification_token(data["verificationToken"], phone)
    if email_is_registered(email):
        raise ServiceError("An account with this email address already exists. Please sign in.")
    if phone_is_registered(phone):
        raise ServiceError("This mobile number is already registered. Please sign in.")

    try:
        with transaction.atomic():
            user = User.objects.create_user(
                email=email,
                phone=phone,
                password=data["password"],
                full_name=data["fullName"],
                avatar=data.get("avatar", ""),
                role=Role.PATIENT,
                phone_verified_at=timezone.now(),
            )
            create_patient_profile(user=user)
    except IntegrityError:
        raise ServiceError("An account with this email or mobile number already exists.") from None

    log_action(actor=user, action="user.registered", target=user, request=request,
               metadata={"role": Role.PATIENT})
    return user


# ---------------------------------------------------------------- login

def _normalise_identifier(identifier):
    identifier = (identifier or "").strip()
    if "@" in identifier:
        return identifier.lower()
    try:
        return normalize_indian_mobile(identifier)
    except Exception:
        return identifier.lower()


def _ensure_not_locked(key):
    window_start = timezone.now() - timedelta(minutes=settings.LOGIN_LOCKOUT_MINUTES)
    attempts = LoginAttempt.objects.filter(identifier=key, created_at__gte=window_start)
    last_ok = attempts.filter(success=True).order_by("-created_at").first()
    if last_ok:
        attempts = attempts.filter(created_at__gt=last_ok.created_at)
    if attempts.filter(success=False).count() >= settings.LOGIN_MAX_FAILURES:
        raise TooManyRequests(
            f"Too many failed sign-in attempts. Please try again in {settings.LOGIN_LOCKOUT_MINUTES} minutes "
            "or sign in with a mobile OTP."
        )


def _record_attempt(*, key, user, method, success, request):
    LoginAttempt.objects.create(identifier=key, user=user, method=method, success=success,
                                ip_address=client_ip(request) if request else None)


def _lock_key(user, typed):
    """Failures count per account (email and phone share one counter); unknown identifiers count as typed."""
    return user.email if user is not None else _normalise_identifier(typed)


def login_with_password(*, identifier, password, request=None):
    user = user_by_identifier(identifier)
    key = _lock_key(user, identifier)
    _ensure_not_locked(key)
    if user is None:
        make_password(password)  # same work as a real check, so timing does not reveal unknown accounts
        ok = False
    else:
        ok = user.check_password(password)
    _record_attempt(key=key, user=user, method=LoginAttempt.Method.PASSWORD, success=ok, request=request)
    if not ok:
        log_action(action="auth.login_failed", target=user, request=request, metadata={"method": "password"})
        raise ServiceError("Invalid email / mobile number or password.")
    update_last_login(None, user)
    log_action(actor=user, action="auth.login", target=user, request=request, metadata={"method": "password"})
    return user


def login_with_otp(*, phone, code, request=None):
    user = User.objects.filter(phone=phone).first()
    key = _lock_key(user, phone)
    _ensure_not_locked(key)
    try:
        verify_otp(phone=phone, purpose=OTPPurpose.LOGIN, code=code)
    except ServiceError:
        _record_attempt(key=key, user=user, method=LoginAttempt.Method.OTP, success=False, request=request)
        raise
    if user is None or not user.is_active:
        raise ServiceError("This account is not active. Please contact support.")
    _record_attempt(key=key, user=user, method=LoginAttempt.Method.OTP, success=True, request=request)
    update_last_login(None, user)
    log_action(actor=user, action="auth.login", target=user, request=request, metadata={"method": "otp"})
    return user


# ---------------------------------------------------------------- tokens and cookies

def _cookie_kwargs():
    return {"httponly": True, "secure": settings.AUTH_COOKIE_SECURE, "samesite": settings.AUTH_COOKIE_SAMESITE}


def set_auth_cookies(response, refresh, remember):
    jwt = settings.SIMPLE_JWT
    response.set_cookie(settings.AUTH_COOKIE_ACCESS, str(refresh.access_token), path="/",
                        max_age=int(jwt["ACCESS_TOKEN_LIFETIME"].total_seconds()), **_cookie_kwargs())
    response.set_cookie(settings.AUTH_COOKIE_REFRESH, str(refresh), path=settings.AUTH_COOKIE_REFRESH_PATH,
                        max_age=int(jwt["REFRESH_TOKEN_LIFETIME"].total_seconds()) if remember else None,
                        **_cookie_kwargs())


def clear_auth_cookies(response):
    response.delete_cookie(settings.AUTH_COOKIE_ACCESS, path="/", samesite=settings.AUTH_COOKIE_SAMESITE)
    response.delete_cookie(settings.AUTH_COOKIE_REFRESH, path=settings.AUTH_COOKIE_REFRESH_PATH,
                           samesite=settings.AUTH_COOKIE_SAMESITE)


def issue_session(user, remember):
    refresh = RefreshToken.for_user(user)
    refresh["remember"] = bool(remember)
    refresh["role"] = user.role
    return refresh


def logout(*, raw_refresh, user=None, request=None):
    if raw_refresh:
        try:
            RefreshToken(raw_refresh).blacklist()
        except TokenError:
            pass  # already expired or revoked
    if user is not None and user.is_authenticated:
        log_action(actor=user, action="auth.logout", target=user, request=request)
