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

`pytest` (inside `carepulse-backend`, with the virtualenv active).
