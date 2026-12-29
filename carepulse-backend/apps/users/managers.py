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
        from apps.common.rules import ensure

        extra.setdefault("role", Role.PATIENT)
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        ensure(extra["role"] != Role.ADMIN, "Admin accounts must be created in admin_profiles.", ValueError)
        return self._create_user(email, phone, password, **extra)

    def create_superuser(self, email, phone, password=None, **extra):
        from .models import AdminProfile

        return AdminProfile.objects.create_superuser(
            email=email,
            phone=phone,
            password=password,
            admin_role=AdminRole.SUPER,
            **extra,
        )


class AdminProfileManager(BaseUserManager):
    use_in_migrations = True

    def create_user(self, email, phone, password=None, **extra):
        from apps.common.rules import ensure

        ensure(email, "Email is required.", ValueError)
        ensure(phone, "Mobile number is required.", ValueError)
        profile = self.model(
            email=self.normalize_email(email).lower(),
            phone=normalize_indian_mobile(phone),
            **extra,
        )
        profile.set_password(password)
        profile.save(using=self._db)
        return profile

    def create_superuser(self, email, phone, password=None, **extra):
        extra.update(admin_role=AdminRole.SUPER, is_staff=True, is_superuser=True)
        return self.create_user(email=email, phone=phone, password=password, **extra)
