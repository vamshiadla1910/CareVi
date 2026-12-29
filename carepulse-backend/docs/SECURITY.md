# Security

## Passwords

- Stored only as a salted PBKDF2-SHA256 hash. Nobody, including an admin, can read a password.
- Never emailed. A new nurse gets a one-time link (3 days) and chooses their own password.
- 5 failed sign-ins from one address lock the account for that address for 15 minutes; 20 from anywhere lock it fully.

## JWT sessions

| | Access token | Refresh token |
|---|---|---|
| Lifetime | 15 minutes | 7 days |
| Cookie | `cp_access`, sent with every request | `cp_refresh`, sent only to `/api/v1/auth/` |
| When it is used | read on every request | replaced; the old one is blacklisted |

Both are HttpOnly cookies, so page scripts cannot read them. State-changing requests also need the CSRF token.
Changing or resetting a password, or switching an account off, ends every session at once.

```text
sign in -> access + refresh cookies
request -> 401 (access expired) -> POST /auth/refresh/ -> new pair -> request repeated
sign out -> refresh token blacklisted, cookies removed
```

Run `python manage.py flushexpiredtokens` daily in production to clear expired tokens.

## Secrets

Kept in `.env`, which is not in Git. Never put them in code, chat or screenshots.

## Password reset

`POST /api/v1/auth/password/forgot/` emails a one-time reset link. A password can be changed only by submitting
the link's `uid` and `token` to `POST /api/v1/auth/password/reset/`. There is no email-only password reset endpoint.
