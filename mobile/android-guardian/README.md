# JanSuraksha Android Guardian Companion (Blueprint)

A consent-first Kotlin blueprint for Android's `NotificationListenerService`.

## Privacy & Consent Design

- **Global pause:** `GuardianPreferences.isPaused` halts all notification inspection immediately.
- **Per-app controls:** Only explicitly enabled packages (e.g., SMS, WhatsApp, Gmail) are inspected.
- **Local-first inspection:** `LocalPreviewInspector` runs deterministic literal-pattern checks entirely on-device without persistence or network calls.
- **Separate cloud opt-in:** `cloudOptInEnabled` defaults to `false`. Only when explicitly enabled by the user does the companion send a sanitized preview + random `event_id` to `POST /api/v1/guardian/analyze`.
- **No persistence or bypasses:** Notification text is never written to logs or local storage, and OS notification access is requested strictly through standard Android settings.

## Status

- **Implementation:** Starter blueprint (`AndroidManifest.xml`, `GuardianPreferences.kt`, `LocalPreviewInspector.kt`, `GuardianNotificationListener.kt`).
- **Build & device testing:** **Pending** — requires an Android Gradle build environment and real-device notification-listener testing.
