"""Every sentence this module shows or emails, looked up by status instead of chosen with if/else."""
from .models import ApplicationStatus as S
from .models import EmailType

# ---- errors
ALREADY_OPEN = "You already have an application in progress. We will contact you once it has been reviewed."
EMAIL_TAKEN = ("This email address is already registered with a CarePulse account. "
               "Please apply using a different email address.")
PHONE_TAKEN = ("This mobile number is already registered with a CarePulse account. "
               "Please apply using a different mobile number.")
NOT_FOUND = "Application not found."
REASON_REQUIRED = "Please give a reason for rejecting this application."
TRACK_NOT_FOUND = "No application matches this Application ID and email address. Please check both and try again."
RESEND_NOT_APPROVED = "The set-password email can only be sent for an approved application."
RESEND_NO_ACCOUNT = "No nurse account is linked to this application."
RESEND_ALREADY_SET = "This nurse has already set a password. They can use 'Forgot password' if needed."

# ---- answers to the admin
SUBMITTED = "Application submitted successfully. We will email you once it has been reviewed."

# (requested status, was the email sent?) -> message. Anything else uses MOVED.
MOVED = "Application moved to '{label}'."
STATUS_CHANGED = {
    (S.APPROVED, True): "Application approved. The nurse account was created and a set-password email was sent.",
    (S.APPROVED, False): ("Application approved and the nurse account was created, but the email could not be "
                          "sent. Use 'Resend email' to try again."),
    (S.REJECTED, False): MOVED + " The email to the applicant could not be sent.",
}

# was the email sent? -> message
RESENT = {
    True: "Set-password email sent.",
    False: "The email could not be sent. Please try again later.",
}

# ---- what the applicant sees on the Track Application page (never staff names or internal remarks)
APPLICANT_STATUS = {
    S.SUBMITTED: "We have received your application.",
    S.UNDER_REVIEW: "Our team is reviewing your details and documents.",
    S.SHORTLISTED: "You have been shortlisted. We will contact you about the next steps.",
    S.REJECTED: "We are unable to take your application further at this time.",
    S.APPROVED: "Your application is approved and your nurse account has been created.",
    S.EMAIL_SENT: "Your account is ready. Check your email for the link to set your password, then sign in.",
}

# ---- emails to the applicant: type -> (subject, body)
EMAILS = {
    EmailType.APPLICATION_RECEIVED: (
        "We received your CarePulse application",
        "Hello {name},\n\n"
        "Thank you for applying for {job} with CarePulse. Our team will review your application "
        "and documents, and we will email you with the outcome.\n\nCarePulse",
    ),
    EmailType.REJECTION: (
        "Update on your CarePulse application",
        "Hello {name},\n\n"
        "Thank you for your interest in {job}. After reviewing your application, we are unable to take it "
        "further at this time.\n\n"
        "Reason: {reason}\n\n"
        "You are welcome to apply again in the future.\n\nCarePulse",
    ),
}

ACCOUNT_INTRO = ("Congratulations! Your CarePulse application has been approved and your nurse account "
                 "has been created. Open this link to set your password and activate your account:")
ACCOUNT_DETAILS = ("Staff ID: {nurse_id}\n"
                   "Sign-in email: {email}\n\n"
                   "How to sign in:\n"
                   "1. Open the link above and choose a password.\n"
                   "2. Go to {site}/login and sign in with your email (or mobile number) and the new password.")
