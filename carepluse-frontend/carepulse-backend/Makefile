.PHONY: run test lint migrate seed

run:
	python manage.py runserver 8000

test:
	pytest

lint:
	ruff check .
	black --check .

migrate:
	python manage.py makemigrations
	python manage.py migrate

seed:
	python manage.py seed_catalog
