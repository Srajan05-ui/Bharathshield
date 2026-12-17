import re
from dataclasses import dataclass

from backend.app.schemas import Citation, DocumentedMatch, FoundIndicator


@dataclass(frozen=True)
class Rule:
    category: str
    terms: tuple[str, ...]
    title: str
    warning_signs: tuple[str, ...]


@dataclass(frozen=True)
class IndicatorSpec:
    indicator: str
    label: str
    reason: str
    pattern: re.Pattern[str]


INDICATOR_SPECS: tuple[IndicatorSpec, ...] = (
    IndicatorSpec(
        "credential_request",
        "Request for credentials",
        "Literally mentions OTP, PIN, CVV, or password.",
        re.compile(r"\b(?:otp|one[\s-]?time[\s-]?password|upi[\s-]?pin|pin|cvv|password|passcode)\b", re.IGNORECASE),
    ),
    IndicatorSpec(
        "urgency",
        "Urgency or account-block pressure",
        "Uses immediate deadlines or threatens account suspension.",
        re.compile(r"\b(?:urgent|immediately|right now|act now|within \d+ hours?|blocked|suspended|freeze|frozen|expire)\b", re.IGNORECASE),
    ),
    IndicatorSpec(
        "advance_fee",
        "Advance fee or payment pressure",
        "Mentions an advance, registration, processing fee, or urgent transfer.",
        re.compile(r"\b(?:advance fee|registration fee|processing fee|security deposit|pay now|transfer money|send money)\b", re.IGNORECASE),
    ),
    IndicatorSpec(
        "impersonation",
        "Possible impersonation or authority claim",
        "References banks, regulators, police, or official KYC verification.",
        re.compile(r"\b(?:rbi|bank officer|police|cbi|enforcement directorate|digital arrest|customs|trai|kyc|customer care)\b", re.IGNORECASE),
    ),
    IndicatorSpec(
        "upi_qr_trap",
        "UPI PIN or QR receive-money claim",
        "Mentions QR scanning, collect requests, or entering a PIN to receive funds.",
        re.compile(r"(?:\b(?:qr|scan|collect request|receive money|cashback|refund)\b.*\b(?:pin|upi|approve|scan)\b|\b(?:pin|upi)\b.*\b(?:receive|refund|cashback)\b)", re.IGNORECASE),
    ),
    IndicatorSpec(
        "suspicious_link",
        "Contains a web link or verification prompt",
        "Includes a URL or asks to click a link to verify an account.",
        re.compile(r"(?:https?://[^\s]+|\b(?:click here|verify account|update kyc)\b)", re.IGNORECASE),
    ),
)

RULES = (
    Rule("otp_credential_request", ("otp", "one time password", "cvv", "password", "upi pin", "pin"), "Credential or OTP request", ("Requests a secret needed to access an account",)),
    Rule("upi_payment_pressure", ("upi", "pay now", "advance fee", "processing fee", "registration fee", "qr", "collect request"), "Payment or UPI/QR pressure", ("Requests an urgent payment, QR scan, or collect approval",)),
    Rule("impersonation", ("rbi", "bank officer", "police", "cbi", "enforcement directorate", "digital arrest", "kyc", "customs", "trai"), "Possible impersonation", ("Claims authority to create urgency or fear",)),
    Rule("phishing", ("http://", "https://", "click here", "verify account", "anydesk", "teamviewer"), "Possible phishing or remote access", ("Includes a link, remote-access tool, or account-verification pressure",)),
)


def detect_indicators(text: str) -> list[FoundIndicator]:
    """Detect literal surface indicators without inferring fraud probability or exposing raw snippets."""
    return [
        FoundIndicator(indicator=spec.indicator, label=spec.label, reason=spec.reason)
        for spec in INDICATOR_SPECS
        if spec.pattern.search(text)
    ]


def find_documented_matches(text: str, limit: int) -> list[DocumentedMatch]:
    lowered = text.casefold()
    matches: list[DocumentedMatch] = []
    for rule in RULES:
        if any(term in lowered for term in rule.terms):
            matches.append(DocumentedMatch(
                record_id=f"rule-{rule.category}",
                category=rule.category,
                title=rule.title,
                warning_signs=list(rule.warning_signs),
                recommended_actions=["Do not share secrets or send money until independently verified.", "Use an official channel you locate yourself to verify the claim."],
                citations=[Citation(title="National Cybercrime Reporting Portal", url="https://cybercrime.gov.in/Webform/cyber_suspect.aspx")],
            ))
    return matches[:limit]
