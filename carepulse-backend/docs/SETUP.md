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

## Mobile OTP: demo or 2Factor

Set `OTP_PROVIDER` in `carepulse-backend/.env`, then restart the backend:

| Value | What happens |
|---|---|
| `OTP_PROVIDER=demo` | No SMS. The OTP is printed in the backend terminal. Development only; production refuses to start with it. |
| `OTP_PROVIDER=2factor` | A real SMS through 2Factor.in. Also set `TWOFACTOR_API_KEY` (and `TWOFACTOR_OTP_TEMPLATE` if you have an approved template). |

## Nurse and admin accounts

Patients register on the website. Admins are created with `createsuperuser`; nurse accounts are
created in Django admin (http://localhost:8000/admin/) with role **Nurse** until nurse onboarding is built.

## Tests

`pytest` (inside `carepulse-backend`, with the virtualenv active).
