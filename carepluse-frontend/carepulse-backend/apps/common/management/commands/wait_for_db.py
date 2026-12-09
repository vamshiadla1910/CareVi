"""Block until the database accepts connections (used by the Docker entrypoint)."""

import time

from django.core.management.base import BaseCommand
from django.db import connections
from django.db.utils import OperationalError


class Command(BaseCommand):
    help = "Wait for the database to become available."

    def handle(self, *args, **options):
        self.stdout.write("Waiting for database...")
        for _ in range(60):
            try:
                connections["default"].cursor()
                self.stdout.write(self.style.SUCCESS("Database available."))
                return
            except OperationalError:
                time.sleep(1)
        raise SystemExit("Database not available after 60 seconds.")
