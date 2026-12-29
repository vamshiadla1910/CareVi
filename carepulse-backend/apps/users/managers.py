from django.contrib.auth.models import BaseUserManager
from django.db import transaction

from apps.common.constants import AdminRole, Role
from apps.common.validators import normalize_indian_mobile


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, phone, password, **extra):
        if not email:
            raise ValueError("Email is required.")
        if not phone:
            raise ValueError("Mobile number is required.")
        is_nurse = extra.get("role") == Role.NURSE
        nurse_name = extra.get("full_name", "")
        nurse_avatar = extra.get("avatar", "")
        user_fields = {key: value for key, value in extra.items() if key not in {"full_name", "avatar"}}
        user = self.model(
            email=None if is_nurse else self.normalize_email(email).lower(),
            phone=None if is_nurse else normalize_indian_mobile(phone),
            full_name="" if is_nurse else nurse_name,
            avatar="" if is_nurse else nurse_avatar,
            **user_fields,
        )
        user.set_password(password)  # always hashed; None gives an unusable password
        with transaction.atomic(using=self._db):
            user.save(using=self._db)
            if user.role == Role.NURSE:
                from apps.nurses.models import NurseCredential

                NurseCredential.objects.using(self._db).create(
                    user=user,
                    email=self.normalize_email(email).lower(),
                    phone=normalize_indian_mobile(phone),
                    full_name=nurse_name,
                    avatar=nurse_avatar,
                    password=user.password,
                )
                user.set_unusable_password()
                user.save(using=self._db, update_fields=["password"])
        return user

    def create_user(self, email, phone, password=None, **extra):
        extra.setdefault("role", Role.PATIENT)
        extra.setdefault("is_staff", False)
        extra.setdefault("is_superuser", False)
        return self._create_user(email, phone, password, **extra)

    def create_superuser(self, email, phone, password=None, **extra):
        extra.update(role=Role.ADMIN, is_staff=True, is_superuser=True)
        user = self._create_user(email, phone, password, **extra)
        from .models import AdminProfile

        AdminProfile.objects.create(user=user, admin_role=AdminRole.SUPER)
        return user
