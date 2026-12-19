
import secrets
import hashlib
import time

OTP_EXPIRY_SECONDS = 300
MAX_OTP_ATTEMPTS = 5

_otp_store = {}


def generate_otp(email: str):
    email = email.strip().lower()

    otp = f"{secrets.randbelow(1_000_000):06d}"

    _otp_store[email] = {
        "hash": hashlib.sha256(otp.encode()).hexdigest(),
        "expires_at": time.time() + OTP_EXPIRY_SECONDS,
        "attempts": 0,
    }

    return otp


def verify_otp(email: str, submitted_otp: str):
    email = email.strip().lower()
    record = _otp_store.get(email)

    if record is None:
        return False

    if time.time() > record["expires_at"]:
        _otp_store.pop(email, None)
        return False

    if record["attempts"] >= MAX_OTP_ATTEMPTS:
        _otp_store.pop(email, None)
        return False

    submitted_hash = hashlib.sha256(
        submitted_otp.encode()
    ).hexdigest()

    record["attempts"] += 1

    if secrets.compare_digest(record["hash"], submitted_hash):
        _otp_store.pop(email, None)
        return True

    return False
