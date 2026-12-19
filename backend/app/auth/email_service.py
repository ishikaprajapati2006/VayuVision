

import os
import smtplib
import ssl
from email.message import EmailMessage


def send_otp_email(receiver_email: str, otp: str):

    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "465"))
    smtp_user = os.getenv("SMTP_USER")
    smtp_password = os.getenv("SMTP_PASSWORD")

    if not all([smtp_host, smtp_user, smtp_password]):
        raise RuntimeError("SMTP configuration is incomplete.")

    message = EmailMessage()

    message["Subject"] = "VayuVision Admin Login OTP"
    message["From"] = smtp_user
    message["To"] = receiver_email

    message.set_content(
        f"""
Hello,

Your VayuVision Admin Login OTP is: {otp}

This OTP expires in 5 minutes.

Do not share this OTP with anyone.

If you did not request this login, please ignore this email.

Regards,
VayuVision Security Team
"""
    )

    context = ssl.create_default_context()

    with smtplib.SMTP_SSL(
        smtp_host,
        smtp_port,
        timeout=30,
        context=context
    ) as server:

        server.login(smtp_user, smtp_password)
        server.send_message(message)
