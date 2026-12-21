"""Business rules written as true/false functions instead of long if/else chains.

    RULES = (
        (email_is_free, "This email address is already registered."),
        (phone_is_free, "This mobile number is already registered."),
    )
    check_rules(RULES, data)   # raises ServiceError with the message of the first rule that is False
"""
from .exceptions import ServiceError


def ensure(condition, message, error=ServiceError):
    """Raise error(message) unless condition is true."""
    if not condition:
        raise error(message)


def check_rules(rules, *args):
    """Run each (function, message) in order and stop at the first function that returns False."""
    for passes, message in rules:
        ensure(passes(*args), message)
