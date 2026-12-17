package org.jansuraksha.guardian

/**
 * Consent-first state for the Guardian companion.
 * Cloud analysis is disabled by default and independent from local preview checks.
 */
data class GuardianPreferences(
    val isPaused: Boolean = false,
    val enabledPackages: Set<String> = emptySet(),
    val cloudOptInEnabled: Boolean = false,
) {
    fun shouldInspectPackage(packageName: String): Boolean =
        !isPaused && enabledPackages.contains(packageName)
}
