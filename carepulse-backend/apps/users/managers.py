from django.contrib.auth.models import BaseUserManager

from apps.common.constants import AdminRole, Role
from apps.common.validators import normalize_indian_mobile


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, phone, password, **extra):
        if not email:
            raise ValueError("Email is required.")
        if not phone:
            raise ValueError("Mobile number is required.")
        user = self.model(
            email=self.normalize_email(email).lower(),
            phone=normalize_indian_mobile(phone),
            **extra,
        )
        user.set_password(password)  # always hashed; None gives an unusable password
        user.save(using=self._db)
        return user

    def create_user(self, email, phone, password=None, **extra):
        extra.setdefault("role", Role.PATIENT)
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, phone, password, **extra)

    def create_superuser(self, email, phone, password=None, **extra):
        from django.utils import timezone

        extra.update(role=Role.ADMIN, is_staff=True, is_superuser=True)
        extra.setdefault("phone_verified_at", timezone.now())
        user = self._create_user(email, phone, password, **extra)
        from .models import AdminProfile

        AdminProfile.objects.create(user=user, admin_role=AdminRole.SUPER)
        return user
