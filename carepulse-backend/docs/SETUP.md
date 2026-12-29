# Setup

## Backend (first time)

```powershell
cd carepulse-backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements/development.txt
copy .env.example .env          # then set DJANGO_SECRET_KEY
python manage.py migrate
python manage.py createsuperuser   # your admin account (email, mobile, name, password)
python manage.py runserver 8000
```

## Frontend

In the repository root: `npm run dev`, then open http://localhost:3000.
Vite forwards `/api/v1/...` to the backend on port 8000, so both must be running.

## Nurse and admin accounts

Patients register on the website. Admins are created with `createsuperuser`; nurse accounts are
created in Django admin (http://localhost:8000/admin/) with role **Nurse** until nurse onboarding is built.

## Tests

Run from `carepulse-backend` with the virtualenv active:

```powershell
python manage.py check
python manage.py makemigrations --check --dry-run
pytest -q
```

## Separate admin accounts

Administrators are stored in `admin_profiles`; patient and nurse accounts remain in `users`.
Apply the migrations with `python manage.py migrate`. Admin login, logout, refresh, profile, and
password-change endpoints use `/api/v1/auth/admin/` and separate `cp_admin_*` cookies. The frontend
keeps admin and patient sessions in separate storage keys.

The existing forgot-password endpoints are intentionally unchanged and only look up `users`.
Consequently, an admin-only account receives the generic success response from
`/api/v1/auth/password/forgot/` without an email, and the direct
`/api/v1/auth/forgot-password/` endpoint reports that no account exists. If a patient shares that
email, those endpoints operate only on the patient account; there is no admin password-reset flow.

To reverse the account-separation migration, first back up the database, then run:

```powershell
python manage.py migrate users 0007
```

Rollback restores the unified account table only when each admin email and phone is still unique
among patients and nurses. It raises a migration error on a collision rather than overwriting or
deleting patient data. Resolve the collision before retrying the rollback.
