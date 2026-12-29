from django.conf import settings
from django.db import migrations


def backfill_assignments(apps, schema_editor):
    database = schema_editor.connection.alias
    Booking = apps.get_model("bookings", "Booking")
    NurseAssignment = apps.get_model("bookings", "NurseAssignment")
    bookings = Booking.objects.using(database).filter(nurse__isnull=False).iterator()
    for booking in bookings:
        if not NurseAssignment.objects.using(database).filter(booking_id=booking.pk, is_active=True).exists():
            NurseAssignment.objects.using(database).create(
                booking_id=booking.pk,
                nurse_id=booking.nurse_id,
                assigned_by_id=booking.assigned_by_id,
                assigned_at=booking.assigned_at or booking.updated_at,
            )


class Migration(migrations.Migration):
    dependencies = [
        ("bookings", "0006_visit"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [migrations.RunPython(backfill_assignments, migrations.RunPython.noop)]
