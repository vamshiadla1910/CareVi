"""SMS delivery. The provider is chosen by settings.OTP_PROVIDER:

    demo     - prints the OTP in the backend terminal (development only, no SMS is sent)
    2factor  - sends a real SMS through 2Factor.in using TWOFACTOR_API_KEY
"""
import json
import logging
import urllib.error
import urllib.parse
import urllib.request

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

logger = logging.getLogger("carepulse.sms")


class SMSDeliveryError(Exception):
    pass


def _send_demo(phone_e164, code, purpose):
    minutes = settings.OTP_TTL_SECONDS // 60
    banner = (
        "\n" + "=" * 52 +
        f"\n  DEMO OTP  ->  {code}"
        f"\n  Mobile   :  {phone_e164}"
        f"\n  Purpose  :  {purpose}"
        f"\n  Valid for:  {minutes} minutes"
        "\n  (OTP_PROVIDER=demo, no SMS was sent)\n" + "=" * 52
    )
    print(banner, flush=True)


def _send_2factor(phone_e164, code, purpose):
    api_key = settings.TWOFACTOR_API_KEY
    if not api_key:
        raise ImproperlyConfigured("OTP_PROVIDER=2factor needs TWOFACTOR_API_KEY in .env")

    phone = phone_e164.lstrip("+")  # 91XXXXXXXXXX
    parts = [settings.TWOFACTOR_BASE_URL.rstrip("/"), urllib.parse.quote(api_key, safe=""), "SMS",
             phone, code]
    if settings.TWOFACTOR_OTP_TEMPLATE:
        parts.append(urllib.parse.quote(settings.TWOFACTOR_OTP_TEMPLATE, safe=""))
    url = "/".join(parts)

    try:
        with urllib.request.urlopen(url, timeout=10) as resp:
            body = json.loads(resp.read().decode("utf-8") or "{}")
    except (urllib.error.URLError, TimeoutError, ValueError) as exc:
        logger.error("2Factor request failed for %s: %s", phone_e164, exc)
        raise SMSDeliveryError("Could not reach the SMS service.") from exc

    if body.get("Status") != "Success":
        # Never log the API key or the OTP
        logger.error("2Factor rejected OTP for %s: %s", phone_e164, body.get("Details"))
        raise SMSDeliveryError("The SMS service rejected the request.")
    logger.info("OTP sent via 2Factor to %s (session %s)", phone_e164, body.get("Details"))


_PROVIDERS = {"demo": _send_demo, "2factor": _send_2factor}


def send_otp_sms(phone_e164, code, purpose):
    provider = (settings.OTP_PROVIDER or "").lower()
    try:
        sender = _PROVIDERS[provider]
    except KeyError:
        raise ImproperlyConfigured(f"Unknown OTP_PROVIDER '{provider}'. Use 'demo' or '2factor'.") from None
    sender(phone_e164, code, purpose)
