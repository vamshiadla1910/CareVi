# Database Design

Tables are named after what they hold. IDs of business records are UUIDs, so they cannot be guessed.

## Relationships

```text
users  (every account; role = patient | nurse | admin)
 |-- 1:1  patient_profiles
 |-- 1:1  admin_profiles
 |-- 1:1  nurse_profiles  --- 0..1:1 ---  nurse_applications
 |                                          |-- 1:N  application_status_history
 |                                          `-- 1:N  email_notification_logs  (also N:0..1 nurse_profiles)
 |-- 1:N  bookings  --- N:1 ---  services
 |-- 1:N  reviews   --- N:1 ---  services
 |-- 1:N  login_attempts
 `-- 1:N  audit_logs
```

## Tables

| Table | Holds | Rules kept by the database |
|---|---|---|
| `users` | email, phone, name, role, hashed password | email and phone are unique |
| `patient_profiles` | address, date of birth, gender | one per user |
| `admin_profiles` | admin role, department, job title | one per user |
| `nurse_profiles` | staff ID, qualification, specialization, city | one per user; one per application; staff ID unique |
| `nurse_applications` | the application form, private résumé, status | one open application per email and per phone |
| `application_status_history` | previous and new status, who, when, remarks | belongs to an application |
| `email_notification_logs` | each email: type, sent or failed, error | belongs to an application |
| `services` | the catalogue | code and name are unique |
| `bookings` | a patient's request for a service | one open booking per patient, service and day |
| `reviews` | rating, comment, status | rating is 1 to 5 |
| `login_attempts` | each sign-in, success or failure | - |
| `audit_logs` | who did what (no passwords, no personal values) | cannot be changed or deleted through the app |
| `token_blacklist_*` | issued and revoked refresh tokens (library tables) | - |

## What happens on delete

| Relationship | Rule |
|---|---|
| user -> profiles, login attempts | deleted with the user |
| user or service -> bookings, reviews | refused while any exist (`PROTECT`) |
| application -> history, email log | deleted with the application |
| admin -> records they created or reviewed; user -> audit log | record kept, link emptied (`SET NULL`) |
