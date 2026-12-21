"""Rate limits for the public endpoints of this module."""
from rest_framework.throttling import SimpleRateThrottle


class JobApplicationThrottle(SimpleRateThrottle):
    """Per IP address, so one visitor cannot flood the admins (or the disk) with applications."""

    scope = "job_application"

    def get_cache_key(self, request, view):
        return self.cache_format % {"scope": self.scope, "ident": self.get_ident(request)}


class ApplicationTrackThrottle(JobApplicationThrottle):
    """Per IP address: limits guessing on the public Track Application page."""

    scope = "application_track"
