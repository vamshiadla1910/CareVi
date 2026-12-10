# Database Design

Built so far: account, patient, sign-in and audit tables (build-order step 1).
All public IDs are UUIDs.

## Relationships

```text
users.User (one table for everyone, role = patient | nurse | admin)
 ├── 1 : 1  users.AdminProfile          (only for role=admin: verifier / operations / super)
 ├── 1 : 1  patients.PatientProfile     (created at registration for role=patient)
 ├── 1 : N  authentication.LoginAttempt (every password / OTP sign-in, success or failure)
 ├── 1 : N  authentication.OTPCode      (login codes; registration codes have no user yet)
 └── 1 : N  audit.AuditLog              (as actor; SET NULL if the user is removed)
```

| Table | Key fields | Rules |
|---|---|---|
| `users_user` | id (UUID), email (unique), phone (unique, `+91XXXXXXXXXX`), full_name, role, avatar, phone_verified_at, password (hashed) | Login by email **or** phone. Phone must be verified by OTP before the account exists. |
| `users_adminprofile` | user (1:1), admin_role, department | Created automatically by `createsuperuser`. |
| `patients_patientprofile` | id, user (1:1), date_of_birth, gender | Created in the same transaction as the patient's User. SavedAddress and Guardian come with the request flow. |
| `authentication_otpcode` | phone, purpose (register/login), user (nullable), code_hash, expires_at, attempts, consumed_at | Only a keyed SHA-256 hash of the code is stored. 5-minute expiry, 5 wrong tries, 60 s resend wait, 5 per hour per number, single use. |
| `authentication_loginattempt` | identifier, user, method (password/otp), success, ip_address | 5 failures in 15 minutes locks that account (email and phone share one counter). |
| `audit_auditlog` | actor, action, target_type, target_id, ip_address, metadata | Append-only: cannot be edited or deleted, read-only in admin. |
| `token_blacklist_*` | (from simplejwt) | Refresh tokens are rotated; old and logged-out ones are blacklisted. |
