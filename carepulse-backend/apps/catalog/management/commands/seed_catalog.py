"""Seed the service catalog from fixtures/services.json."""
from django.core.management import call_command
from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Load catalog seed data."

    def handle(self, *args, **options):
        call_command("loaddata", "fixtures/services.json")
        self.stdout.write(self.style.SUCCESS("Catalog seeded."))
