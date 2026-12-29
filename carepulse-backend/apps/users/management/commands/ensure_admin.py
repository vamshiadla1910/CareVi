"""Create or update an admin account in admin_profiles.

The password is read from CAREPULSE_ADMIN_PASSWORD or securely prompted for.
"""
import getpass
import os

from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.common.constants import AdminRole
from apps.common.rules import ensure
from apps.common.validators import normalize_indian_mobile
from apps.users.models import AdminProfile


class Command(BaseCommand):
    help = "Create or update a CareVi administrator account."

    def add_arguments(self, parser):
        parser.add_argument("--email", required=True)
        parser.add_argument("--phone", required=True)
        parser.add_argument("--full-name", default="CarePulse Admin")
        parser.add_argument("--current-email", default=None)

    def handle(self, *args, email, phone, full_name, current_email=None, **options):
        email = email.strip().lower()
        current_email = (current_email or "").strip().lower() or None
        try:
            phone = normalize_indian_mobile(phone)
        except ValidationError as exc:
            raise CommandError(str(exc)) from None

        password = os.environ.get("CAREPULSE_ADMIN_PASSWORD") or getpass.getpass("Admin password: ")
        ensure(password, "A password is required.", CommandError)

        target = AdminProfile.objects.filter(email__iexact=email).first()
        source = AdminProfile.objects.filter(email__iexact=current_email or email).first()
        ensure(
            not (current_email and current_email != email and source is None),
            f"No admin account found with --current-email {current_email}.",
            CommandError,
        )
        ensure(
            target is None or source is None or target.pk == source.pk,
            f"{email} already belongs to another admin account.",
            CommandError,
        )
        profile = target or source
        phone_owner = AdminProfile.objects.filter(phone=phone).exclude(
            pk=getattr(profile, "pk", None)
        ).exists()
        ensure(not phone_owner, f"Mobile number {phone} already belongs to another admin account.", CommandError)

        with transaction.atomic():
            created = profile is None
            account = profile or AdminProfile(admin_role=AdminRole.SUPER)
            account.email = email
            account.phone = phone
            account.full_name = full_name
            account.admin_role = AdminRole.SUPER
            account.is_active = True
            account.is_staff = True
            account.is_superuser = True
            account.set_password(password)
            account.save()

        action = ("Created", "Updated")[not created]
        self.stdout.write(self.style.SUCCESS(f"{action} admin account {email} ({phone})."))
