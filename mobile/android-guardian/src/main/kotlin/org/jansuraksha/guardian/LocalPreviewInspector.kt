package org.jansuraksha.guardian

/**
 * On-device literal indicator check. Never persists raw notification text or infers fraud probability.
 */
object LocalPreviewInspector {
    private val rules = listOf(
        "credential_request" to Regex("""\b(otp|pin|cvv|password|upi pin)\b""", RegexOption.IGNORE_CASE),
        "urgency" to Regex("""\b(urgent|immediately|right now|act now|blocked|suspended)\b""", RegexOption.IGNORE_CASE),
        "advance_fee" to Regex("""\b(advance fee|registration fee|processing fee|pay now)\b""", RegexOption.IGNORE_CASE),
        "impersonation" to Regex("""\b(rbi|bank officer|police|cbi|digital arrest|kyc)\b""", RegexOption.IGNORE_CASE),
        "suspicious_link" to Regex("""https?://\S+""", RegexOption.IGNORE_CASE),
    )

    fun detectIndicators(previewText: String): List<String> {
        if (previewText.isBlank()) return emptyList()
        return rules.filter { (_, pattern) -> pattern.containsMatchIn(previewText) }.map { it.first }
    }
}
