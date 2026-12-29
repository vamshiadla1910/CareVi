from django.db import migrations


def mark_unvisited_assignments_pending(apps, schema_editor):
    database = schema_editor.connection.alias
    NurseAssignment = apps.get_model("bookings", "NurseAssignment")
    Visit = apps.get_model("bookings", "Visit")
    bookings_with_visits = Visit.objects.using(database).values("booking_id")

    NurseAssignment.objects.using(database).filter(
        is_active=True,
        status="accepted",
    ).exclude(
        booking_id__in=bookings_with_visits,
    ).update(status="pending")


class Migration(migrations.Migration):
    dependencies = [
        ("bookings", "0008_nurseassignment_status"),
    ]

    operations = [
        migrations.RunPython(
            mark_unvisited_assignments_pending,
            migrations.RunPython.noop,
        ),
    ]
