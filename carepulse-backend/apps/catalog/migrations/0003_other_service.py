"""The booking form also offers "Other Specialized Clinical Care"; add it so it can be booked."""
from django.db import migrations


def add_other(apps, schema_editor):
    Service = apps.get_model("catalog", "Service")
    Service.objects.get_or_create(code="srv-other", defaults={
        "name": "Other Specialized Clinical Care",
        "category": "Specialized Medical Nursing",
        "short_description": "Any other home nursing need. Describe it in the request and our team will review it.",
        "is_active": True,
        "display_order": 99,
    })


class Migration(migrations.Migration):
    dependencies = [("catalog", "0002_seed_services")]

    operations = [migrations.RunPython(add_other, migrations.RunPython.noop)]
