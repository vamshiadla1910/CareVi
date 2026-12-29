from apps.common.utils import client_ip

from .models import AdminHistory, AdminProfile, PatientHistory, User


def _request_details(request):
    return {
        True: lambda: {
            "ip_address": client_ip(request),
            "user_agent": request.META.get("HTTP_USER_AGENT", "")[:255],
        },
        False: lambda: {"ip_address": None, "user_agent": ""},
    }[request is not None]()


def record_admin_history(*, account=None, action, field_name="", old_value="", new_value="", request=None):
    return AdminHistory.objects.create(
        account=account,
        action=action,
        field_name=field_name,
        old_value=old_value,
        new_value=new_value,
        **_request_details(request),
    )


def record_patient_history(*, account, action, field_name="", old_value="", new_value="", request=None):
    return PatientHistory.objects.create(
        account=account,
        action=action,
        field_name=field_name,
        old_value=old_value,
        new_value=new_value,
        **_request_details(request),
    )


def record_login_history(account, success, request):
    actions = {
        AdminProfile: record_admin_history,
        User: lambda **fields: {
            True: record_patient_history,
            False: lambda **unused: None,
        }[account.role == "patient"](**fields),
    }
    recorder = actions.get(type(account), lambda **unused: None)
    return recorder(account=account, action=("login_success", "login_failed")[not success], request=request)


def record_patient_account_event(account, action, request=None, field_name="", old_value="", new_value=""):
    recorder = {
        True: lambda: record_patient_history(
            account=account,
            action=action,
            field_name=field_name,
            old_value=old_value,
            new_value=new_value,
            request=request,
        ),
        False: lambda: None,
    }[account.role == "patient"]
    return recorder()
