"""Rate limit for submitting reviews (per signed-in account)."""
from rest_framework.throttling import UserRateThrottle


class ReviewThrottle(UserRateThrottle):
    scope = "review"
