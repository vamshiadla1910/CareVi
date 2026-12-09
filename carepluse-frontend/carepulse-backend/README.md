# CarePulse Backend

Django REST API for the Hyderabad home nursing platform.

## Quick start (local, SQLite)

```bash
cd carepulse-backend
python -m venv .venv
# Windows: .venv\Scripts\activate    macOS/Linux: source .venv/bin/activate
pip install -r requirements/development.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver 8000
```

- Health check: http://localhost:8000/health/
- API docs: http://localhost:8000/api/docs/
- API base: http://localhost:8000/api/v1/

## With Docker (Postgres, Redis, Celery)

```bash
docker compose up --build
```

See `docs/SETUP.md` for details and `docs/ARCHITECTURE.md` for how the apps fit together.
