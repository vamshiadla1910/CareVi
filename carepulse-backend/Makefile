.PHONY: install run migrate test lint docker-up

install:
	pip install -r requirements/development.txt

run:
	python manage.py runserver

migrate:
	python manage.py migrate

test:
	pytest

lint:
	ruff check .

docker-up:
	docker compose up --build
