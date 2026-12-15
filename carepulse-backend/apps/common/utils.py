"""Small shared helpers."""
from django.conf import settings


def client_ip(request):
    """The caller's IP address.

    X-Forwarded-For is only trusted behind NUM_PROXIES known proxies, and then the address that
    the nearest trusted proxy recorded is used (a client can add fake entries only to the left).
    """
    num_proxies = getattr(settings, "NUM_PROXIES", 0) or 0
    forwarded = request.META.get("HTTP_X_FORWARDED_FOR")
    if num_proxies and forwarded:
        addresses = [a.strip() for a in forwarded.split(",") if a.strip()]
        if addresses:
            return addresses[-min(num_proxies, len(addresses))]
    return request.META.get("REMOTE_ADDR")
