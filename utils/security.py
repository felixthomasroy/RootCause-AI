import re


def sanitize_log(text):

    if not text:
        return ""

    text = str(text)

    # Mask database connection credentials.
    text = re.sub(
        r"(?i)([a-z][a-z0-9+.-]*://)[^/\s@]+@",
        r"\1[REDACTED]@",
        text
    )

    # Mask private keys.
    text = re.sub(
        r"-----BEGIN [^-]*PRIVATE KEY-----.*?"
        r"-----END [^-]*PRIVATE KEY-----",
        "[PRIVATE KEY REDACTED]",
        text,
        flags=re.DOTALL
    )

    # Mask bearer tokens.
    text = re.sub(
        r"(?i)\bBearer\s+[A-Za-z0-9._~+/=-]+",
        "Bearer [REDACTED]",
        text
    )

    # Mask common credential fields.
    text = re.sub(
        r"""(?i)(["']?(?:password|passwd|pwd|"""
        r"""api[_-]?key|access[_-]?token|"""
        r"""refresh[_-]?token|secret|"""
        r"""client[_-]?secret|authorization)["']?"""
        r"""\s*[:=]\s*)"""
        r"""(?:"[^"]*"|'[^']*'|[^\s,;]+)""",
        r"\1[REDACTED]",
        text
    )

    # Mask Google API keys.
    text = re.sub(
        r"AIza[0-9A-Za-z_-]{35}",
        "[GOOGLE API KEY REDACTED]",
        text
    )

    # Mask GitHub tokens.
    text = re.sub(
        r"\b(?:gh[pousr]_[A-Za-z0-9]+|"
        r"github_pat_[A-Za-z0-9_]+)\b",
        "[GITHUB TOKEN REDACTED]",
        text
    )

    # Mask JWT tokens.
    text = re.sub(
        r"\beyJ[A-Za-z0-9_-]+\."
        r"[A-Za-z0-9_-]+\."
        r"[A-Za-z0-9_-]+\b",
        "[JWT REDACTED]",
        text
    )

    # Mask email addresses.
    text = re.sub(
        r"\b[A-Za-z0-9._%+-]+@"
        r"[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b",
        "[EMAIL REDACTED]",
        text
    )

    return text.strip()
def redact_secrets(text):
    return sanitize_log(text)