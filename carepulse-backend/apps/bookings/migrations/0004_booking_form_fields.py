"""Match the website's Book Appointment form: patient name and purpose, free-text treatment time,
optional preferred date and city. Existing bookings are kept and filled in sensibly."""
import datetime

from django.db import migrations, models


def fill_existing(apps, schema_editor):
    Booking = apps.get_model("bookings", "Booking")
    for booking in Booking.objects.select_related("user", "service"):
        booking.patient_name = booking.patient_name or booking.user.full_name
        booking.purpose = booking.purpose or booking.service.name
        # Times saved earlier look like "05:42:00"; show them the way people write them: "5:42 AM".
        try:
            t = datetime.time.fromisoformat(str(booking.preferred_time))
            booking.preferred_time = t.strftime("%I:%M %p").lstrip("0")
        except ValueError:
            pass
        booking.save(update_fields=["patient_name", "purpose", "preferred_time"])


class Migration(migrations.Migration):
    dependencies = [
        ("bookings", "0003_booking_location"),
        ("catalog", "0003_other_service"),
    ]

    operations = [
        migrations.RemoveConstraint(model_name="booking", name="one_open_booking_per_service_per_day"),
        migrations.AddField(model_name="booking", name="patient_name",
                            field=models.CharField(default="", max_length=120), preserve_default=False),
        migrations.AddField(model_name="booking", name="purpose",
                            field=models.CharField(blank=True, max_length=200)),
        migrations.AlterField(model_name="booking", name="appointment_date",
                              field=models.DateField(blank=True, db_index=True, null=True)),
        migrations.AlterField(model_name="booking", name="preferred_time",
                              field=models.CharField(max_length=100)),
        migrations.AlterField(model_name="booking", name="city",
                              field=models.CharField(blank=True, max_length=100)),
        migrations.RunPython(fill_existing, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name="booking",
            constraint=models.UniqueConstraint(
                condition=models.Q(("status__in", ["PENDING", "APPROVED"])),
                fields=("user", "patient_name", "service", "appointment_date"),
                name="one_open_booking_per_service_per_day",
            ),
        ),
    ]
