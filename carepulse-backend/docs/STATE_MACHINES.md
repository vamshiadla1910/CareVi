# Status flows

Each flow is a dictionary (`current status -> allowed next statuses`) in the module's `transitions.py`.

## Nurse application

```text
submitted -> shortlisted -> approved -> email_sent
    |             |
    `-------------+--> rejected (final, needs a reason)
```

The admin sees the email first; Send Mail saves the status and emails the applicant (shortlisted, rejected, approved).
`approved` creates the nurse account. The system sets `email_sent` once the set-password email is delivered.

## Booking

```text
PENDING -> APPROVED -> COMPLETED
   |          `------> CANCELLED
   |-> REJECTED
   `-> CANCELLED (by the admin, or by the patient while still pending)
```

## Review

`PENDING`, `APPROVED` (shown on the website) and `HIDDEN`. An admin may move a review between any of them.
