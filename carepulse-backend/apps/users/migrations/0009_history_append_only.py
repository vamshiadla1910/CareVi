from django.db import migrations


TABLES = ("admin_history", "patient_history")
CREATE_SQL = {
    "postgresql": (
        "CREATE OR REPLACE FUNCTION reject_history_mutation() RETURNS trigger AS $$ "
        "BEGIN RAISE EXCEPTION 'account history is append-only'; END; $$ LANGUAGE plpgsql",
        "CREATE TRIGGER admin_history_no_update BEFORE UPDATE OR DELETE ON admin_history "
        "FOR EACH ROW EXECUTE FUNCTION reject_history_mutation()",
        "CREATE TRIGGER patient_history_no_update BEFORE UPDATE OR DELETE ON patient_history "
        "FOR EACH ROW EXECUTE FUNCTION reject_history_mutation()",
    ),
    "sqlite": (
        "CREATE TRIGGER admin_history_no_update BEFORE UPDATE ON admin_history "
        "BEGIN SELECT RAISE(ABORT, 'account history is append-only'); END",
        "CREATE TRIGGER admin_history_no_delete BEFORE DELETE ON admin_history "
        "BEGIN SELECT RAISE(ABORT, 'account history is append-only'); END",
        "CREATE TRIGGER patient_history_no_update BEFORE UPDATE ON patient_history "
        "BEGIN SELECT RAISE(ABORT, 'account history is append-only'); END",
        "CREATE TRIGGER patient_history_no_delete BEFORE DELETE ON patient_history "
        "BEGIN SELECT RAISE(ABORT, 'account history is append-only'); END",
    ),
}
DROP_SQL = {
    "postgresql": (
        "DROP TRIGGER IF EXISTS admin_history_no_update ON admin_history",
        "DROP TRIGGER IF EXISTS patient_history_no_update ON patient_history",
        "DROP FUNCTION IF EXISTS reject_history_mutation()",
    ),
    "sqlite": (
        "DROP TRIGGER IF EXISTS admin_history_no_update",
        "DROP TRIGGER IF EXISTS admin_history_no_delete",
        "DROP TRIGGER IF EXISTS patient_history_no_update",
        "DROP TRIGGER IF EXISTS patient_history_no_delete",
    ),
}


def create_history_guards(apps, schema_editor):
    cursor = schema_editor.connection.cursor()
    for statement in CREATE_SQL.get(schema_editor.connection.vendor, ()):
        cursor.execute(statement)


def remove_history_guards(apps, schema_editor):
    cursor = schema_editor.connection.cursor()
    for statement in DROP_SQL.get(schema_editor.connection.vendor, ()):
        cursor.execute(statement)


class Migration(migrations.Migration):
    dependencies = [("users", "0008_remove_adminprofile_user_and_more")]

    operations = [migrations.RunPython(create_history_guards, remove_history_guards)]
