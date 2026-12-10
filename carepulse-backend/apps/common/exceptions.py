"""One error format for the whole API: {"message": "...", "errors": {field: [..]}}."""
from rest_framework import status
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.views import exception_handler


class ServiceError(APIException):
    """Raised by services for a business-rule failure the user should see."""

    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = "The request could not be completed."


class TooManyRequests(ServiceError):
    status_code = status.HTTP_429_TOO_MANY_REQUESTS
    default_detail = "Too many attempts. Please try again later."


class ExternalServiceError(ServiceError):
    status_code = status.HTTP_502_BAD_GATEWAY
    default_detail = "An outside service did not respond. Please try again."


def _first_message(detail):
    if isinstance(detail, list):
        return _first_message(detail[0]) if detail else ""
    if isinstance(detail, dict):
        for value in detail.values():
            msg = _first_message(value)
            if msg:
                return msg
        return ""
    return str(detail)


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None
    detail = response.data
    if isinstance(exc, ValidationError):
        errors = detail if isinstance(detail, dict) else {"non_field_errors": detail}
        response.data = {"message": _first_message(detail), "errors": errors}
    else:
        message = detail.get("detail", _first_message(detail)) if isinstance(detail, dict) else detail
        response.data = {"message": str(message)}
    return response
