# API Documentation

Base URL: `/api/v1/`. Errors always look like `{"message": "...", "errors": {"field": ["..."]}}`.

## Auth (`/api/v1/auth/`)

The session is two **HttpOnly cookies** (`cp_access` 15 min, `cp_refresh` 7 days when "remember me",
otherwise until the browser closes). Page scripts never see the tokens. Every POST/PATCH must send the
`X-CSRFToken` header with the value of the `csrftoken` cookie (get it once from `GET csrf/`).

| Method | Path | Body | Result |
|---|---|---|---|
| GET | `csrf/` | – | Sets the `csrftoken` cookie |
| POST | `otp/request/` | `{phone, purpose: "register" \| "login"}` | Sends a 6-digit OTP. `{message, expiresIn, resendIn, demo}` |
| POST | `otp/verify/` | `{phone, purpose: "register", code}` | `{verificationToken}` (valid 15 min) for `register/` |
| POST | `otp/verify/` | `{phone, purpose: "login", code, rememberMe}` | Signs in: sets cookies, returns `{user}` |
| POST | `register/` | `{fullName, email, phone, password, confirmPassword, avatar?, verificationToken}` | 201 `{user}` — creates User (role patient) + PatientProfile. Does not sign in. |
| POST | `login/` | `{identifier (email or mobile), password, rememberMe}` | Sets cookies, returns `{user}` |
| POST | `refresh/` | – (uses the refresh cookie) | New access cookie, rotated refresh cookie. 401 if the session ended. |
| POST | `logout/` | – | Blacklists the refresh token, clears cookies |
| GET | `me/` | – | `{user}` for the signed-in account |
| PATCH | `me/` | `{fullName?, avatar?}` | Updated `{user}` |

`user` = `{id, name, fullName, email, phone ("+91 98765 43210"), phoneVerified, role, avatar, joinedDate}`.

### Limits
- OTP: 60 s between sends, 5 sends per number per hour, 5 wrong tries per code, expires in 5 minutes.
- Login: 5 failed attempts in 15 minutes locks the account for 15 minutes (OTP sign-in still offered).
- Per-IP limits: `THROTTLE_*` settings in `config/settings/base.py`.
