# CarePulse Backend

Django REST API for the CarePulse nursing consultancy platform. The React frontend lives in the repository root.

## Quick start

```bash
cd carepulse-backend
python -m venv .venv
.venv\Scripts\activate        # Windows  (source .venv/bin/activate on macOS/Linux)
pip install -r requirements/development.txt
copy .env.example .env          # cp on macOS/Linux; OTP_PROVIDER=demo prints OTPs in this terminal
python manage.py migrate
python manage.py runserver
```

Or with Docker: `docker compose up --build`.

See [docs/SETUP.md](docs/SETUP.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
