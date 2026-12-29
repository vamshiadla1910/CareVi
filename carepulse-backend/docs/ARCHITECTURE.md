# Architecture

CarePulse is a **modular monolith**: one Django project and one database, split into modules with clear borders.

## Modules

| Module | Owns | Used by |
|---|---|---|
| `common` | rules, validators, shared fields, base views, errors (no tables) | everyone |
| `users` | accounts and admin profiles | authentication, nurses, applications |
| `authentication` | sign-up, sign-in, passwords, JWT sessions | nurses, applications |
| `patients` | patient profiles | authentication, users |
| `nurses` | nurse profiles, creating nurse accounts | applications |
| `applications` | nurse job applications, from form to account | - |
| `catalog` | the services patients can book | bookings, reviews |
| `bookings` | appointment requests, nurse assignments, visits | - |
| `replacements` | patient nurse-replacement requests and admin decisions | bookings, nurses |
| `reviews` | ratings and reviews | - |
| `notifications` | sending email | authentication, applications |
| `audit` | who did what, and when | every module that changes data |

## The same files in every module

A module has only the files it needs.

| File | Job |
|---|---|
| `urls.py` | address -> view |
| `views.py` | check the input, call a service, shape the answer. No business rules |
| `serializers.py` | JSON <-> Python, and field validation |
| `services.py` or `services/` | business rules and every write to the database |
| `selectors.py` | database reads |
| `transitions.py` | which status may follow which |
| `messages.py` | texts, looked up by status |
| `models.py` | tables |
| `throttles.py`, `filters.py`, `permissions.py`, `admin.py`, `tests/` | as named |

`services.py` becomes a `services/` folder when it has several separate jobs. Its `__init__.py` lists what other
modules may use.

## One request, step by step

```text
React -> urls.py -> views.py -> serializers.py -> services -> models.py -> database
                                                     |-> transitions.py  (is this move allowed?)
                                                     |-> audit           (record who did it)
                                                     `-> notifications   (send the email)
```

## How decisions are written

1. **True/false functions** listed as rules, run by `common.rules.check_rules`:

   ```python
   SUBMISSION_RULES = (
       (lambda data: not email_is_registered(data["email"]), messages.EMAIL_TAKEN),
       (lambda data: not phone_is_registered(data["phone"]), messages.PHONE_TAKEN),
   )
   ```

2. **Dictionaries** instead of `if / elif` when a value picks what happens:

   ```python
   HANDLERS = {S.REJECTED: _reject, S.APPROVED: approve, ...}
   ```

3. A plain `if` stays where it is the clearest way to say one thing, such as "only log when something changed".

## Limits, checked by `tests/test_architecture.py`

- No Python file over 500 lines.
- No placeholder files: add a file when there is code for it.
- A module never imports another module's views, urls, throttles, filters or admin.
