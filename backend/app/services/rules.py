from dataclasses import dataclass

from backend.app.schemas import Citation, DocumentedMatch


@dataclass(frozen=True)
class Rule:
    category: str
    terms: tuple[str, ...]
    title: str
    warning_signs: tuple[str, ...]


RULES = (
    Rule("otp_credential_request", ("otp", "one time password", "cvv", "password"), "Credential or OTP request", ("Requests a secret needed to access an account",)),
    Rule("upi_payment_pressure", ("upi", "pay now", "advance fee", "processing fee"), "Payment pressure", ("Requests an urgent or advance payment",)),
    Rule("impersonation", ("rbi", "bank officer", "police", "digital arrest", "kyc"), "Possible impersonation", ("Claims authority to create urgency or fear",)),
    Rule("phishing", ("http://", "https://", "click here", "verify account"), "Possible phishing", ("Includes a link or account-verification pressure",)),
)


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
                citations=[Citation(title="National Cybercrime Reporting Portal", url="https://cybercrime.gov.in/")],
            ))
    return matches[:limit]
