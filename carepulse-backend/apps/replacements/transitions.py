"""Allowed replacement-request decisions."""
from apps.common.rules import ensure

from .models import NurseReplacementRequest


def check_replacement_decision(status):
    ensure(
        status == NurseReplacementRequest.Status.PENDING,
        "Only a pending replacement request can be resolved.",
    )
