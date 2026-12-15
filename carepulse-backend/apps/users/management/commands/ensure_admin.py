"""Create the CarePulse admin account, or promote/update it if it already exists.

Safe to run more than once. The password is never stored in code: pass it via the
CAREPULSE_ADMIN_PASSWORD environment variable, or type it when prompted.

    python manage.py ensure_admin --email admin@carepulse.com --phone 9652124871
"""
import getpass
import os

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.common.constants import AdminRole, Role
from apps.common.validators import normalize_indian_mobile
from apps.users.models import AdminProfile, User


class Command(BaseCommand):
    help = "Create or update the single CarePulse admin account (role=admin, staff, superuser)."

    def add_arguments(self, parser):
        parser.add_argument("--email", required=True)
        parser.add_argument("--phone", required=True)
        parser.add_argument("--full-name", default="CarePulse Admin")
        parser.add_argument("--current-email", default=None,
                            help="Existing admin account to move to --email (keeps one admin, deletes nothing).")

    def handle(self, *args, email, phone, full_name, current_email=None, **options):
        email = email.strip().lower()
        current_email = (current_email or "").strip().lower() or None
        try:
            phone = normalize_indian_mobile(phone)
        except Exception as exc:
            raise CommandError(str(exc)) from None

        password = os.environ.get("CAREPULSE_ADMIN_PASSWORD") or getpass.getpass("Admin password: ")
        if not password:
            raise CommandError("A password is required.")

        user = User.objects.filter(email__iexact=email).first()
        if current_email and current_email != email:
            existing = User.objects.filter(email__iexact=current_email).first()
            if existing is None:
                raise CommandError(f"No account found with --current-email {current_email}.")
            if existing.role != Role.ADMIN:
                raise CommandError(f"{current_email} is not an admin account; refusing to change it.")
            if user is not None:
                raise CommandError(f"{email} already belongs to another account.")
            user = existing
            user.email = email

        if User.objects.filter(phone=phone).exclude(pk=getattr(user, "pk", None)).exists():
            raise CommandError(f"Mobile number {phone} already belongs to another account.")

        with transaction.atomic():
            created = user is None
            if created:
                user = User.objects.create_user(email=email, phone=phone, password=password, full_name=full_name)
            user.role = Role.ADMIN
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True
            user.phone = phone
            user.full_name = full_name
            user.set_password(password)  # Django's hasher; plain text is never saved
            user.save()

            profile, _ = AdminProfile.objects.get_or_create(user=user, defaults={"admin_role": AdminRole.SUPER})
            if profile.admin_role != AdminRole.SUPER:
                profile.admin_role = AdminRole.SUPER
                profile.save(update_fields=["admin_role"])

        self.stdout.write(self.style.SUCCESS(
            f"{'Created' if created else 'Updated'} admin account {user.email} ({user.phone})."
        ))
