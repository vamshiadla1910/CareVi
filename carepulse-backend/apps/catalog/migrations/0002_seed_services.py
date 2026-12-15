"""Put the 8 nursing services the website already shows into the Service table.

Safe to run again: a service whose code already exists is left as it is (so edits made later in the
Django admin are kept). Undoing this migration removes nothing.
"""
from django.db import migrations

SERVICES = [
    ("srv-1", "Post-Surgical & Wound Management", "Critical & Post-Operative Care",
     "Specialized post-operative recovery, aseptic surgical wound dressing, drain management, "
     "and complication prevention."),
    ("srv-2", "ICU & High-Dependency Home Care", "Critical & Post-Operative Care",
     "Continuous critical care nursing for ventilator-dependent or tracheostomized patients requiring "
     "intensive monitoring."),
    ("srv-3", "Elderly & Geriatric Nursing Care", "Elderly & Geriatric Care",
     "Compassionate, patient-centered long-term care focusing on mobility, dignity, fall prevention, "
     "and chronic condition supervision."),
    ("srv-4", "Palliative & Hospice Nursing Care", "Specialized Medical Nursing",
     "Empathetic, holistic palliative support focusing on comfort, pain alleviation, emotional "
     "reassurance, and family guidance."),
    ("srv-5", "Pediatric & Neonatal Specialized Care", "Pediatric & Neonatal Care",
     "Skilled neonatal and pediatric nurses delivering gentle, expert clinical attention for newborns, "
     "infants, and young children."),
    ("srv-6", "Infusion Therapy & IV Antibiotic Administration", "Specialized Medical Nursing",
     "Expert in-home intravenous therapy, port-a-cath flushing, chemotherapy follow-up infusions, "
     "and parenteral nutrition."),
    ("srv-7", "Chronic Disease & Diabetes Supervision", "Specialized Medical Nursing",
     "Systematic monitoring of vital parameters, insulin titration, dietary compliance, and preventive "
     "clinical checks."),
    ("srv-8", "Rehabilitation & Bedside Attendant Care", "Elderly & Geriatric Care",
     "Active physical recovery, transfer assistance, passive range-of-motion exercises, and "
     "round-the-clock bedside nursing."),
]


def add_services(apps, schema_editor):
    Service = apps.get_model("catalog", "Service")
    for order, (code, name, category, description) in enumerate(SERVICES, start=1):
        Service.objects.get_or_create(code=code, defaults={
            "name": name, "category": category, "short_description": description,
            "is_active": True, "display_order": order,
        })


class Migration(migrations.Migration):
    dependencies = [("catalog", "0001_initial")]

    operations = [migrations.RunPython(add_services, migrations.RunPython.noop)]
