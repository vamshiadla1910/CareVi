"""Load the 11 services and Hyderabad localities from fixtures/."""

from django.core.management.base import BaseCommand


class Command(BaseCommand):
    help = "Seed the service catalogue and Hyderabad localities."

    def handle(self, *args, **options):
        # TODO: call_command("loaddata", "services", "localities_hyderabad") once models exist.
        self.stdout.write("Catalog models not defined yet; nothing seeded.")
