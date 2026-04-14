package com.grkndev.wormshareintent

import android.content.Intent
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class WormShareIntentModule : Module() {

    override fun definition() = ModuleDefinition {
        Name("WormShareIntent")

        Events("onShareReceived")

        /**
         * Called when the app receives a new intent while already running (warm start).
         */
        OnNewIntent { intent ->
            val url = extractUrl(intent)
            if (url != null) {
                sendEvent("onShareReceived", mapOf("url" to url))
            }
        }

        /**
         * Returns the URL from the intent that launched the app cold (if any).
         * Call once on app start. Returns null if not launched via share intent.
         * Clears the intent action so subsequent calls return null.
         */
        Function("getInitialSharedUrl") {
            val activity = appContext.activityProvider?.currentActivity
                ?: return@Function null
            val intent = activity.intent ?: return@Function null
            val url = extractUrl(intent)
            if (url != null) {
                // Clear intent so repeated calls don't re-trigger
                activity.intent = Intent(intent).apply { action = null }
            }
            url
        }
    }

    private fun extractUrl(intent: Intent?): String? {
        if (intent == null) return null
        if (intent.action != Intent.ACTION_SEND) return null
        if (intent.type != "text/plain") return null
        val text = intent.getStringExtra(Intent.EXTRA_TEXT) ?: return null
        return if (text.startsWith("http://") || text.startsWith("https://")) {
            text.trim()
        } else {
            null
        }
    }
}
