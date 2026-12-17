package org.jansuraksha.guardian

import android.app.Notification
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification
import java.util.UUID

/**
 * Notification listener enforcing pause, per-app allowlist, local-first inspection,
 * and separate cloud opt-in before calling POST /api/v1/guardian/analyze.
 */
class GuardianNotificationListener(
    private val preferencesProvider: () -> GuardianPreferences = { GuardianPreferences() },
    private val cloudAnalyzer: ((sanitizedPreview: String, sourceApp: String, eventId: String) -> Unit)? = null,
) : NotificationListenerService() {

    override fun onNotificationPosted(sbn: StatusBarNotification?) {
        val notification = sbn ?: return
        val prefs = preferencesProvider()
        if (!prefs.shouldInspectPackage(notification.packageName)) return

        val preview = notification.notification.extras
            ?.getCharSequence(Notification.EXTRA_TEXT)
            ?.toString()
            ?.take(300)
            ?.trim()
            .orEmpty()
        if (preview.isEmpty()) return

        val localIndicators = LocalPreviewInspector.detectIndicators(preview)
        if (localIndicators.isNotEmpty() && prefs.cloudOptInEnabled) {
            val eventId = "android-${UUID.randomUUID()}"
            cloudAnalyzer?.invoke(preview, mapSourceApp(notification.packageName), eventId)
        }
    }

    private fun mapSourceApp(packageName: String): String = when {
        packageName.contains("whatsapp", ignoreCase = true) -> "whatsapp"
        packageName.contains("gm", ignoreCase = true) -> "gmail"
        else -> "sms"
    }
}
